import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Account, Api, Entry, errorMessage } from '../core/api';
import { ACCOUNT_KIND, RupeesPipe, lastFour } from '../shared/format';

@Component({
  selector: 'mb-statement',
  imports: [RouterLink, RupeesPipe, DatePipe],
  template: `
    <a routerLink="/dashboard" class="text-sm font-semibold text-teal-700 hover:text-teal-600">← Back to overview</a>

    @if (account(); as a) {
      <section class="mt-4 rounded-xl bg-navy-900 p-6 text-navy-100">
        <p class="text-sm">{{ kind(a.kind) }} · {{ four(a.accountNo) }}</p>
        <p class="mt-1 text-3xl font-bold text-white">{{ a.availablePaise | rupees }}</p>
        <p class="mt-1 text-xs">Available balance
          @if (a.availablePaise !== a.balancePaise) { · Ledger balance {{ a.balancePaise | rupees }} }</p>
        <dl class="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div><dt>Account number</dt><dd class="font-mono text-white">{{ a.accountNo }}</dd></div>
          <div><dt>IFSC</dt><dd class="font-mono text-white">{{ a.ifsc }}</dd></div>
          <div><dt>Opened</dt><dd class="text-white">{{ a.openedOn | date: 'd MMM y' }}</dd></div>
          @if (a.interestRate) { <div><dt>Interest</dt><dd class="text-white">{{ a.interestRate }}% a year</dd></div> }
        </dl>
      </section>
    }

    <section class="mt-6 rounded-xl bg-white shadow-card" aria-labelledby="st-title">
      <h1 id="st-title" class="border-b border-line px-5 py-4 text-base font-bold text-navy-900">Transactions</h1>
      @if (error(); as e) { <p class="px-5 py-4 text-sm text-red-700" role="alert">{{ e }}</p> }
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-navy-50 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="px-5 py-2.5 font-semibold">Date</th>
              <th class="px-5 py-2.5 font-semibold">Details</th>
              <th class="px-5 py-2.5 text-right font-semibold">Withdrawal</th>
              <th class="px-5 py-2.5 text-right font-semibold">Deposit</th>
              <th class="hidden px-5 py-2.5 text-right font-semibold sm:table-cell">Balance</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            @for (e of entries(); track e.entryId) {
              <tr>
                <td class="whitespace-nowrap px-5 py-3 text-muted">{{ e.postedAt | date: 'd MMM y' }}</td>
                <td class="px-5 py-3">
                  <span class="block text-ink">{{ e.narration || e.kind }}</span>
                  <span class="block font-mono text-xs text-muted">{{ e.reference }} · {{ e.channel }}</span>
                </td>
                <td class="whitespace-nowrap px-5 py-3 text-right text-ink">{{ e.direction === 'D' ? (e.amountPaise | rupees) : '' }}</td>
                <td class="whitespace-nowrap px-5 py-3 text-right text-teal-700">{{ e.direction === 'C' ? (e.amountPaise | rupees) : '' }}</td>
                <td class="hidden whitespace-nowrap px-5 py-3 text-right text-muted sm:table-cell">{{ e.balanceAfterPaise | rupees }}</td>
              </tr>
            } @empty {
              @if (!loading()) { <tr><td colspan="5" class="px-5 py-8 text-center text-muted">No transactions yet.</td></tr> }
            }
          </tbody>
        </table>
      </div>
      <div class="border-t border-line px-5 py-4 text-center">
        @if (loading()) {
          <span class="text-sm text-muted">Loading…</span>
        } @else if (nextBefore()) {
          <button type="button" (click)="load()" class="text-sm font-semibold text-teal-700 hover:text-teal-600">Show older transactions</button>
        } @else if (entries().length) {
          <span class="text-xs text-muted">That is the full history of this account.</span>
        }
      </div>
    </section>
  `,
})
export class StatementPage {
  private readonly api = inject(Api);
  /** From the route: /accounts/:accountNo */
  readonly accountNo = input.required<string>();

  protected readonly account = signal<Account | null>(null);
  protected readonly entries = signal<Entry[]>([]);
  protected readonly nextBefore = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly kind = (k: string) => ACCOUNT_KIND[k] ?? k;
  protected readonly four = lastFour;

  constructor() {
    effect(() => {
      const no = this.accountNo();
      this.entries.set([]);
      this.nextBefore.set(null);
      void this.api.accounts().then((list) => this.account.set(list.find((a) => a.accountNo === no) ?? null), () => undefined);
      void this.load(true);
    });
  }

  async load(first = false) {
    this.loading.set(true);
    this.error.set(null);
    try {
      const page = await this.api.statement(this.accountNo(), first ? undefined : this.nextBefore() ?? undefined);
      this.entries.update((list) => (first ? page.entries : [...list, ...page.entries]));
      this.nextBefore.set(page.nextBefore);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}
