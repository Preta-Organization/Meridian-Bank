import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, Consent, ConsentPurpose, Profile, errorMessage } from '../core/api';

const PURPOSES: { key: ConsentPurpose; title: string; text: string }[] = [
  { key: 'personalisation', title: 'Personalised offers and content',
    text: 'Use what Meridian knows about your accounts (for example your segment and the cards you hold) to choose which offers you see. Off: you still see general offers.' },
  { key: 'marketing', title: 'Marketing messages',
    text: 'Send you offers by SMS, email and WhatsApp. Messages about your account and security are always sent.' },
  { key: 'analytics', title: 'Usage analytics',
    text: 'Measure how NetBanking is used, to make it better. No names or numbers are included.' },
  { key: 'partner_sharing', title: 'Share with partners',
    text: 'Let partners such as insurers see that you may be interested in their products. They never see your account details.' },
];

@Component({
  selector: 'mb-profile',
  imports: [DatePipe],
  template: `
    <h1 class="text-2xl font-bold text-navy-900">Profile and privacy</h1>
    @if (error(); as e) { <p class="mt-4 text-sm text-red-700" role="alert">{{ e }}</p> }

    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <section class="rounded-xl bg-white p-5 shadow-card" aria-labelledby="me-title">
        <h2 id="me-title" class="text-base font-bold text-navy-900">Your details</h2>
        @if (profile(); as p) {
          <dl class="mt-4 grid grid-cols-[9rem_1fr] gap-y-2.5 text-sm">
            <dt class="text-muted">Name</dt><dd class="text-ink">{{ p.fullName }}</dd>
            <dt class="text-muted">Customer ID</dt><dd class="font-mono text-ink">{{ p.customerId }}</dd>
            <dt class="text-muted">Mobile</dt><dd class="font-mono text-ink">{{ p.mobile ?? '—' }}</dd>
            <dt class="text-muted">Email</dt><dd class="text-ink">{{ p.email ?? '—' }}</dd>
            <dt class="text-muted">City</dt><dd class="text-ink">{{ p.city ?? '—' }}</dd>
            <dt class="text-muted">Home branch</dt><dd class="font-mono text-ink">{{ p.homeBranchIfsc ?? '—' }}</dd>
            <dt class="text-muted">Customer since</dt><dd class="text-ink">{{ p.customerSince | date: 'd MMM y' }}</dd>
            <dt class="text-muted">KYC</dt><dd class="text-ink">{{ p.kycStatus ?? '—' }}</dd>
          </dl>
          <p class="mt-4 text-xs text-muted">To change your mobile number or address, visit your home branch with your ID. We mask your details on screen for your safety.</p>
        }
      </section>

      <section class="rounded-xl bg-white p-5 shadow-card" aria-labelledby="consent-title">
        <h2 id="consent-title" class="text-base font-bold text-navy-900">Your consent</h2>
        <p class="mt-1 text-sm text-muted">You can change these at any time. Changes apply at once.</p>
        <ul class="mt-4 divide-y divide-line">
          @for (p of purposes; track p.key) {
            <li class="flex gap-4 py-4">
              <div class="flex-1">
                <p class="font-semibold text-ink" [id]="'c-' + p.key">{{ p.title }}</p>
                <p class="mt-1 text-sm text-muted">{{ p.text }}</p>
                @if (consent(p.key); as c) { <p class="mt-1 text-xs text-muted">Last changed {{ c.decidedAt | date: 'd MMM y, h:mm a' }}</p> }
              </div>
              <button type="button" role="switch" [attr.aria-checked]="granted(p.key)" [attr.aria-labelledby]="'c-' + p.key"
                      [disabled]="saving() === p.key" (click)="toggle(p.key)"
                      class="relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60"
                      [class]="granted(p.key) ? 'bg-teal-600 text-white hover:bg-teal-700 hover:text-white' : 'bg-line text-ink hover:bg-navy-100 hover:text-ink'">
                <span class="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                      [class.translate-x-5]="granted(p.key)"></span>
                <span class="sr-only">{{ granted(p.key) ? 'On' : 'Off' }}</span>
              </button>
            </li>
          }
        </ul>
        @if (saved(); as s) { <p class="text-sm text-teal-700" role="status">{{ s }}</p> }
      </section>
    </div>
  `,
})
export class ProfilePage implements OnInit {
  private readonly api = inject(Api);
  protected readonly purposes = PURPOSES;
  protected readonly profile = signal<Profile | null>(null);
  protected readonly consents = signal<Consent[]>([]);
  protected readonly saving = signal<ConsentPurpose | null>(null);
  protected readonly saved = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  async ngOnInit() {
    try {
      const [p, c] = await Promise.all([this.api.me(), this.api.consents()]);
      this.profile.set(p);
      this.consents.set(c);
    } catch (err) {
      this.error.set(errorMessage(err));
    }
  }

  protected consent(k: ConsentPurpose) {
    return this.consents().find((c) => c.purpose === k);
  }
  protected granted(k: ConsentPurpose) {
    return this.consent(k)?.granted ?? false;
  }

  async toggle(k: ConsentPurpose) {
    const next = !this.granted(k);
    this.saving.set(k);
    this.saved.set(null);
    this.error.set(null);
    try {
      this.consents.set(await this.api.setConsents({ [k]: next }));
      this.saved.set(`Saved: ${PURPOSES.find((p) => p.key === k)!.title} turned ${next ? 'on' : 'off'}.`);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.saving.set(null);
    }
  }
}
