import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Api, errorMessage } from '../core/api';
import { PUBLIC_SITE } from '../core/env';
import { Session } from '../core/session';
import { Logo } from '../shared/logo';

const TABS = [
  { key: 'personal', label: 'Personal' },
  { key: 'card', label: 'Credit card' },
  { key: 'business', label: 'Business' },
  { key: 'corporate', label: 'Corporate' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

const REASONS: Record<string, string> = {
  logout: 'You have logged out. Close the browser window if you are on a shared computer.',
  timeout: 'You were logged out after 5 minutes without activity, to keep your account safe.',
  expired: 'Your session has ended. Please log in again.',
};

@Component({
  selector: 'mb-login',
  imports: [Logo],
  template: `
    <div class="min-h-screen md:grid md:grid-cols-[1fr_minmax(0,32rem)]">
      <aside class="hidden bg-navy-900 p-10 text-navy-100 md:flex md:flex-col">
        <a [href]="site" class="text-navy-100 hover:text-white"><mb-logo [light]="true" /></a>
        <div class="my-auto max-w-md">
          <h1 class="text-3xl font-bold leading-tight text-white">Banking that keeps you safe, every time you log in.</h1>
          <ul class="mt-6 space-y-3 text-sm text-navy-100">
            <li>Meridian will never call you to ask for your password or OTP.</li>
            <li>Always check the address bar before you log in.</li>
            <li>You are logged out after 5 minutes without activity.</li>
          </ul>
        </div>
        <p class="text-xs text-navy-100">Meridian Demo Bank is fictional. No real money.</p>
      </aside>

      <section class="flex min-h-screen flex-col bg-white px-5 py-8 sm:px-10">
        <div class="flex items-center justify-between md:hidden">
          <a [href]="site" class="text-ink hover:text-navy-900"><mb-logo /></a>
        </div>
        <div class="mx-auto my-auto w-full max-w-sm py-8">
          <h2 class="text-2xl font-bold text-navy-900">Log in to NetBanking</h2>

          <div class="mt-5 grid grid-cols-4 gap-1 rounded-lg bg-navy-50 p-1" role="tablist" aria-label="Login type">
            @for (t of tabs; track t.key) {
              <button type="button" role="tab" [attr.aria-selected]="tab() === t.key" (click)="tab.set(t.key)"
                      class="rounded-md px-1 py-2 text-xs font-semibold"
                      [class]="tab() === t.key ? 'bg-navy-900 text-white hover:text-white' : 'text-navy-900 hover:bg-white hover:text-navy-900'">{{ t.label }}</button>
            }
          </div>

          @if (notice(); as n) {
            <p class="mt-5 rounded-md bg-teal-50 px-3 py-2.5 text-sm text-teal-700" role="status">{{ n }}</p>
          }

          @if (tab() !== 'personal') {
            <div class="mt-6 rounded-lg border border-line p-5 text-sm text-muted">
              <p class="font-semibold text-ink">{{ tabLabel() }} login is coming soon.</p>
              <p class="mt-1">For now, use Personal NetBanking with your customer ID.</p>
              <button type="button" (click)="tab.set('personal')" class="mt-3 text-sm font-semibold text-teal-700 hover:text-teal-600">Go to Personal login</button>
            </div>
          } @else if (step() === 'password') {
            <form class="mt-6 space-y-4" (submit)="submitPassword($event)" novalidate>
              <label class="block">
                <span class="text-sm font-medium text-ink">Customer ID</span>
                <input name="customerId" autocomplete="username" inputmode="text" maxlength="9" required
                       [value]="customerId()" (input)="customerId.set(val($event).toUpperCase())" placeholder="MD1234567"
                       class="mt-1 w-full rounded-md border border-line px-3 py-2.5 font-mono text-ink uppercase placeholder:text-muted/60 focus:border-teal-600" />
                <span class="mt-1 block text-xs text-muted">Your customer ID was shown when you opened the account.</span>
              </label>
              <label class="block">
                <span class="text-sm font-medium text-ink">Password</span>
                <span class="relative mt-1 block">
                  <input name="password" [type]="showPassword() ? 'text' : 'password'" autocomplete="current-password" required
                         [value]="password()" (input)="password.set(val($event))"
                         class="w-full rounded-md border border-line px-3 py-2.5 pr-16 text-ink focus:border-teal-600" />
                  <button type="button" (click)="showPassword.set(!showPassword())"
                          class="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-teal-700 hover:text-teal-600">{{ showPassword() ? 'Hide' : 'Show' }}</button>
                </span>
              </label>
              @if (demo(); as d) {
                <p class="rounded-md bg-gold-100 px-3 py-2 text-xs text-ink">Demo bank: every customer's password is <strong class="font-mono">{{ d.demoPassword }}</strong></p>
              }
              @if (error(); as e) { <p class="text-sm text-red-700" role="alert">{{ e }}</p> }
              <button type="submit" [disabled]="busy()"
                      class="w-full rounded-md bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 hover:text-white disabled:opacity-60">
                {{ busy() ? 'Checking…' : 'Continue' }}</button>
            </form>
          } @else {
            <form class="mt-6 space-y-4" (submit)="submitOtp($event)" novalidate>
              <p class="text-sm text-muted">We sent a 6-digit OTP to your registered mobile number. It is valid for 5 minutes.</p>
              <label class="block">
                <span class="text-sm font-medium text-ink">OTP</span>
                <input name="otp" autocomplete="one-time-code" inputmode="numeric" maxlength="6" required autofocus
                       [value]="otp()" (input)="otp.set(val($event).replace(digitsOnly, ''))"
                       class="mt-1 w-full rounded-md border border-line px-3 py-2.5 text-center font-mono text-xl tracking-[0.5em] text-ink focus:border-teal-600" />
              </label>
              @if (otpHint(); as h) { <p class="rounded-md bg-gold-100 px-3 py-2 text-xs text-ink">{{ h }}</p> }
              @if (error(); as e) { <p class="text-sm text-red-700" role="alert">{{ e }}</p> }
              <button type="submit" [disabled]="busy() || otp().length !== 6"
                      class="w-full rounded-md bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 hover:text-white disabled:opacity-60">
                {{ busy() ? 'Verifying…' : 'Log in' }}</button>
              <button type="button" (click)="back()" class="w-full text-sm font-semibold text-navy-900 hover:text-teal-700">Use a different customer ID</button>
            </form>
          }

          <div class="mt-8 border-t border-line pt-5 text-sm text-muted">
            New to Meridian? <a [href]="site + 'open-account'" class="font-semibold text-teal-700 hover:text-teal-600">Open a savings account</a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class LoginPage implements OnInit {
  private readonly api = inject(Api);
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  /** From the website's login menu: /login?t=card */
  readonly t = input<string>();
  readonly reason = input<string>();

  protected readonly site = PUBLIC_SITE.endsWith('/') ? PUBLIC_SITE : PUBLIC_SITE + '/';
  protected readonly tabs = TABS;
  protected readonly digitsOnly = /\D/g;
  protected readonly tab = signal<TabKey>('personal');
  protected readonly tabLabel = computed(() => TABS.find((t) => t.key === this.tab())!.label);
  protected readonly step = signal<'password' | 'otp'>('password');
  protected readonly customerId = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly otp = signal('');
  protected readonly challengeId = signal<string | null>(null);
  protected readonly otpHint = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(null);
  protected readonly demo = signal<{ demoPassword: string } | null>(null);

  async ngOnInit() {
    const t = this.t();
    if (t && TABS.some((x) => x.key === t)) this.tab.set(t as TabKey);
    this.notice.set(REASONS[this.reason() ?? ''] ?? null);
    if (await this.session.ensure()) {
      await this.router.navigateByUrl('/dashboard');
      return;
    }
    this.demo.set(await this.api.demo().catch(() => null));
  }

  protected val(e: Event) {
    return (e.target as HTMLInputElement).value;
  }

  async submitPassword(e: Event) {
    e.preventDefault();
    const id = this.customerId().trim();
    if (!/^MD[0-9]{7}$/.test(id)) return this.error.set('Customer ID is MD followed by 7 digits.');
    if (!this.password()) return this.error.set('Enter your password.');
    await this.run(async () => {
      const c = await this.api.login(id, this.password());
      this.password.set('');
      this.challengeId.set(c.challengeId);
      this.otpHint.set(c.otpHint);
      this.step.set('otp');
    });
  }

  async submitOtp(e: Event) {
    e.preventDefault();
    await this.run(async () => {
      await this.api.verifyLogin(this.customerId().trim(), this.challengeId()!, this.otp());
      this.session.start(this.customerId().trim());
      await this.router.navigateByUrl('/dashboard');
    });
  }

  back() {
    this.step.set('password');
    this.otp.set('');
    this.error.set(null);
  }

  private async run(work: () => Promise<void>) {
    this.busy.set(true);
    this.error.set(null);
    this.notice.set(null);
    try {
      await work();
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
