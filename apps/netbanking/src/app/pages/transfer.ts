import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Account, Api, Beneficiary, TransferResult, errorMessage } from '../core/api';
import { ACCOUNT_KIND, RupeesPipe, lastFour } from '../shared/format';

const DEPOSIT_KINDS = new Set(['fd', 'rd', 'fcnr']);
const COOLING_LIMIT_PAISE = 10_000_00;
const PER_TRANSFER_LIMIT_PAISE = 2_00_000_00;

type Step = 'form' | 'otp' | 'done';
const INPUT = 'mt-1 w-full rounded-md border border-line bg-white px-3 py-2.5 text-ink focus:border-teal-600';
const PRIMARY = 'rounded-md bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 hover:text-white disabled:opacity-60';
const SECONDARY = 'rounded-md border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-navy-50 hover:text-navy-900';

@Component({
  selector: 'mb-transfer',
  imports: [RouterLink, RupeesPipe, DatePipe],
  template: `
    <h1 class="text-2xl font-bold text-navy-900">Send money</h1>
    <p class="mt-1 text-sm text-muted">To a Meridian account it arrives at once. To another bank it goes by NEFT / IMPS. Up to ₹2,00,000 a transfer.</p>

    <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section class="rounded-xl bg-white p-5 shadow-card" aria-labelledby="send-title">
        <h2 id="send-title" class="text-base font-bold text-navy-900">Transfer</h2>

        @if (step() === 'done' && result(); as r) {
          <div class="mt-4 rounded-lg bg-teal-50 p-5" role="status">
            <p class="text-lg font-bold text-teal-700">{{ r.amountPaise | rupees }} sent</p>
            <p class="mt-1 text-sm text-ink">to {{ payee()?.nickname }} ({{ r.route }})</p>
            <dl class="mt-3 grid grid-cols-2 gap-2 text-sm">
              <dt class="text-muted">Reference</dt><dd class="font-mono text-ink">{{ r.reference }}</dd>
              <dt class="text-muted">Balance after</dt><dd class="text-ink">{{ r.balanceAfterPaise | rupees }}</dd>
            </dl>
            <div class="mt-4 flex gap-3">
              <button type="button" (click)="reset()" [class]="primary">Send again</button>
              <a [routerLink]="['/accounts', from()]" [class]="secondary">View statement</a>
            </div>
          </div>
        } @else {
          <form class="mt-4 space-y-4" (submit)="submit($event)" novalidate>
            <label class="block">
              <span class="text-sm font-medium text-ink">From</span>
              <select [class]="input" [value]="from()" (change)="from.set(val($event))" [disabled]="step() === 'otp'">
                @for (a of accounts(); track a.accountNo) {
                  <option [value]="a.accountNo">{{ kind(a.kind) }} {{ four(a.accountNo) }} · {{ a.availablePaise | rupees }}</option>
                }
              </select>
            </label>
            <label class="block">
              <span class="text-sm font-medium text-ink">To</span>
              <select [class]="input" [value]="payeeId()" (change)="payeeId.set(val($event))" [disabled]="step() === 'otp'">
                <option value="">Choose a payee</option>
                @for (b of payees(); track b.beneficiaryId) {
                  <option [value]="b.beneficiaryId">{{ b.nickname }} · {{ four(b.accountNo) }}{{ b.inCooling ? ' (new)' : '' }}</option>
                }
              </select>
              @if (payee()?.inCooling) {
                <span class="mt-1 block text-xs text-ink">New payee: up to ₹10,000 until {{ payee()!.coolingUntil | date: 'h:mm a' }}. This protects you if someone added the payee without you.</span>
              }
            </label>
            <label class="block">
              <span class="text-sm font-medium text-ink">Amount (₹)</span>
              <input inputmode="decimal" [class]="input" [value]="amount()" (input)="amount.set(val($event))" [disabled]="step() === 'otp'" placeholder="0.00" />
            </label>
            <label class="block">
              <span class="text-sm font-medium text-ink">Remarks <span class="text-muted">(optional)</span></span>
              <input maxlength="60" [class]="input" [value]="remarks()" (input)="remarks.set(val($event))" [disabled]="step() === 'otp'" />
            </label>

            @if (step() === 'otp') {
              <div class="rounded-lg border border-line bg-navy-50 p-4">
                <p class="text-sm text-ink">Send <strong>{{ amountPaise() | rupees }}</strong> to <strong>{{ payee()?.nickname }}</strong>? Enter the OTP sent to your mobile.</p>
                <input inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-label="OTP" autofocus
                       [value]="otp()" (input)="otp.set(val($event).replace(digits, ''))"
                       class="mt-3 w-40 rounded-md border border-line bg-white px-3 py-2 text-center font-mono text-lg tracking-[0.4em] text-ink" />
                @if (hint(); as h) { <p class="mt-2 text-xs text-muted">{{ h }}</p> }
              </div>
            }
            @if (error(); as e) { <p class="text-sm text-red-700" role="alert">{{ e }}</p> }
            <div class="flex gap-3">
              <button type="submit" [disabled]="busy()" [class]="primary">{{ step() === 'otp' ? 'Confirm and send' : 'Continue' }}</button>
              @if (step() === 'otp') { <button type="button" (click)="cancelOtp()" [class]="secondary">Change details</button> }
            </div>
          </form>
        }
      </section>

      <section class="rounded-xl bg-white p-5 shadow-card" aria-labelledby="payee-title">
        <h2 id="payee-title" class="text-base font-bold text-navy-900">Payees</h2>
        <ul class="mt-3 divide-y divide-line text-sm">
          @for (b of payees(); track b.beneficiaryId) {
            <li class="py-2.5">
              <span class="block font-semibold text-ink">{{ b.nickname }}</span>
              <span class="block font-mono text-xs text-muted">{{ b.accountNo }} · {{ b.ifsc }}</span>
            </li>
          } @empty {
            <li class="py-2.5 text-muted">No payees yet. Add one below.</li>
          }
        </ul>

        <form class="mt-4 space-y-3 border-t border-line pt-4" (submit)="addPayee($event)" novalidate>
          <h3 class="text-sm font-semibold text-navy-900">Add a payee</h3>
          <input aria-label="Nickname" placeholder="Nickname, e.g. Rent" [class]="input" [value]="pName()" (input)="pName.set(val($event))" [disabled]="!!pChallenge()" />
          <input aria-label="Account number" placeholder="DEMO-0123456789" [class]="input + ' font-mono'" [value]="pAccount()" (input)="pAccount.set(val($event).toUpperCase())" [disabled]="!!pChallenge()" />
          <input aria-label="IFSC" placeholder="DEMO0001000" [class]="input + ' font-mono'" [value]="pIfsc()" (input)="pIfsc.set(val($event).toUpperCase())" [disabled]="!!pChallenge()" />
          @if (pChallenge()) {
            <input aria-label="OTP" inputmode="numeric" maxlength="6" placeholder="6-digit OTP" [class]="input + ' font-mono tracking-[0.3em]'"
                   [value]="pOtp()" (input)="pOtp.set(val($event).replace(digits, ''))" />
            @if (pHint(); as h) { <p class="text-xs text-muted">{{ h }}</p> }
          }
          @if (pError(); as e) { <p class="text-sm text-red-700" role="alert">{{ e }}</p> }
          @if (pDone(); as d) { <p class="text-sm text-teal-700" role="status">{{ d }}</p> }
          <button type="submit" [disabled]="pBusy()" [class]="primary + ' w-full'">{{ pChallenge() ? 'Verify and add' : 'Get OTP' }}</button>
          <p class="text-xs text-muted">A new payee can receive up to ₹10,000 in the first 30 minutes.</p>
        </form>
      </section>
    </div>
  `,
})
export class TransferPage implements OnInit {
  private readonly api = inject(Api);
  protected readonly input = INPUT;
  protected readonly primary = PRIMARY;
  protected readonly secondary = SECONDARY;
  protected readonly digits = /\D/g;
  protected readonly kind = (k: string) => ACCOUNT_KIND[k] ?? k;
  protected readonly four = lastFour;

  protected readonly accounts = signal<Account[]>([]);
  protected readonly payees = signal<Beneficiary[]>([]);
  protected readonly from = signal('');
  protected readonly payeeId = signal('');
  protected readonly amount = signal('');
  protected readonly remarks = signal('');
  protected readonly otp = signal('');
  protected readonly challengeId = signal<string | null>(null);
  protected readonly hint = signal<string | null>(null);
  protected readonly step = signal<Step>('form');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly result = signal<TransferResult | null>(null);
  protected readonly payee = computed(() => this.payees().find((b) => b.beneficiaryId === this.payeeId()) ?? null);
  protected readonly amountPaise = computed(() => {
    const v = this.amount().replace(/,/g, '').trim();
    return /^\d+(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : NaN;
  });

  protected readonly pName = signal('');
  protected readonly pAccount = signal('');
  protected readonly pIfsc = signal('');
  protected readonly pOtp = signal('');
  protected readonly pChallenge = signal<string | null>(null);
  protected readonly pHint = signal<string | null>(null);
  protected readonly pBusy = signal(false);
  protected readonly pError = signal<string | null>(null);
  protected readonly pDone = signal<string | null>(null);

  async ngOnInit() {
    try {
      const [accounts, payees] = await Promise.all([this.api.accounts(), this.api.beneficiaries()]);
      const operative = accounts.filter((a) => !DEPOSIT_KINDS.has(a.kind) && a.status === 'active');
      this.accounts.set(operative);
      this.from.set(operative[0]?.accountNo ?? '');
      this.payees.set(payees);
    } catch (err) {
      this.error.set(errorMessage(err));
    }
  }

  protected val(e: Event) {
    return (e.target as HTMLInputElement | HTMLSelectElement).value;
  }

  async submit(e: Event) {
    e.preventDefault();
    this.error.set(null);
    if (this.step() === 'otp') return this.confirm();
    const p = this.amountPaise();
    const from = this.accounts().find((a) => a.accountNo === this.from());
    if (!from) return this.error.set('Choose the account to send from.');
    if (!this.payee()) return this.error.set('Choose a payee.');
    if (!(p >= 100)) return this.error.set('Enter an amount of at least ₹1.');
    if (p > PER_TRANSFER_LIMIT_PAISE) return this.error.set('The limit is ₹2,00,000 a transfer.');
    if (this.payee()!.inCooling && p > COOLING_LIMIT_PAISE) return this.error.set('This payee is new: up to ₹10,000 for now.');
    if (p > from.availablePaise) return this.error.set('Not enough balance in this account.');
    await this.run(this.busy, this.error, async () => {
      const c = await this.api.otp('transfer');
      this.challengeId.set(c.challengeId);
      this.hint.set(c.otpHint);
      this.otp.set('');
      this.step.set('otp');
    });
  }

  private async confirm() {
    if (this.otp().length !== 6) return this.error.set('Enter the 6-digit OTP.');
    await this.run(this.busy, this.error, async () => {
      const r = await this.api.transfer({
        fromAccount: this.from(), beneficiaryId: this.payeeId(), amountPaise: this.amountPaise(),
        remarks: this.remarks().trim() || undefined, challengeId: this.challengeId()!, otp: this.otp(),
      });
      this.result.set(r);
      this.step.set('done');
      this.accounts.update((list) => list.map((a) => (a.accountNo === this.from() ? { ...a, availablePaise: r.balanceAfterPaise, balancePaise: r.balanceAfterPaise } : a)));
    });
  }

  cancelOtp() {
    this.step.set('form');
    this.challengeId.set(null);
    this.otp.set('');
  }

  reset() {
    this.cancelOtp();
    this.amount.set('');
    this.remarks.set('');
    this.result.set(null);
  }

  async addPayee(e: Event) {
    e.preventDefault();
    this.pError.set(null);
    this.pDone.set(null);
    if (!this.pChallenge()) {
      if (this.pName().trim().length < 2) return this.pError.set('Give the payee a nickname.');
      if (!/^DEMO-[0-9]{10}$/.test(this.pAccount().trim())) return this.pError.set('Account numbers look like DEMO-0123456789.');
      if (!/^DEMO[0-9]{7}$/.test(this.pIfsc().trim())) return this.pError.set('Demo IFSC codes look like DEMO0001000.');
      await this.run(this.pBusy, this.pError, async () => {
        const c = await this.api.otp('add_beneficiary');
        this.pChallenge.set(c.challengeId);
        this.pHint.set(c.otpHint);
      });
      return;
    }
    if (this.pOtp().length !== 6) return this.pError.set('Enter the 6-digit OTP.');
    await this.run(this.pBusy, this.pError, async () => {
      await this.api.addBeneficiary({
        nickname: this.pName().trim(), accountNo: this.pAccount().trim(), ifsc: this.pIfsc().trim(),
        challengeId: this.pChallenge()!, otp: this.pOtp(),
      });
      this.payees.set(await this.api.beneficiaries());
      this.pDone.set(`${this.pName().trim()} added. You can send up to ₹10,000 for the first 30 minutes.`);
      this.pName.set(''); this.pAccount.set(''); this.pIfsc.set(''); this.pOtp.set('');
      this.pChallenge.set(null);
    });
  }

  private async run(busy: ReturnType<typeof signal<boolean>>, error: ReturnType<typeof signal<string | null>>, work: () => Promise<void>) {
    busy.set(true);
    try {
      await work();
    } catch (err) {
      error.set(errorMessage(err));
    } finally {
      busy.set(false);
    }
  }
}
