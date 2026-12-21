import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Account, Api, Card, Offer, Profile, errorMessage } from '../core/api';
import { PUBLIC_SITE } from '../core/env';
import { ACCOUNT_KIND, RupeesPipe, lastFour } from '../shared/format';

const DEPOSIT_KINDS = new Set(['fd', 'rd', 'fcnr']);

@Component({
  selector: 'mb-dashboard',
  imports: [RouterLink, RupeesPipe, DatePipe],
  template: `
    @if (error(); as e) {
      <p class="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{{ e }}</p>
    }

    <section class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-navy-900">{{ greeting() }}{{ profile() ? ', ' + profile()!.firstName : '' }}</h1>
        @if (profile()?.previousLoginAt; as at) {
          <p class="mt-1 text-sm text-muted">Your last login was {{ at | date: 'd MMM y, h:mm a' }}. Not you? Call us at once.</p>
        }
      </div>
      <div class="flex flex-wrap gap-2">
        <a routerLink="/transfer" class="rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 hover:text-white">Send money</a>
        <a routerLink="/cards" class="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-50 hover:text-navy-900">Manage cards</a>
      </div>
    </section>

    @if (rekycDue(); as due) {
      <p class="mt-5 rounded-md border border-gold-500/40 bg-gold-100 px-4 py-3 text-sm text-ink">
        Your KYC update is due on {{ due | date: 'd MMM y' }}. Visit your home branch with your ID to keep your account active.
      </p>
    }

    <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="space-y-6">
        <section class="rounded-xl bg-white p-5 shadow-card" aria-labelledby="acc-title">
          <div class="flex items-baseline justify-between">
            <h2 id="acc-title" class="text-base font-bold text-navy-900">Accounts</h2>
            <p class="text-sm text-muted">Total available <strong class="text-ink">{{ totalAvailable() | rupees }}</strong></p>
          </div>
          @if (loading()) {
            <div class="mt-4 h-20 animate-pulse rounded-lg bg-navy-50"></div>
          } @else {
            <ul class="mt-4 divide-y divide-line">
              @for (a of operative(); track a.accountNo) {
                <li>
                  <a [routerLink]="['/accounts', a.accountNo]" class="flex items-center justify-between gap-4 py-3 text-ink hover:text-navy-900 group">
                    <span>
                      <span class="block font-semibold text-navy-900 group-hover:text-teal-700">{{ kind(a.kind) }}</span>
                      <span class="block text-xs text-muted">{{ four(a.accountNo) }} · {{ a.ifsc }}{{ a.role !== 'primary' ? ' · ' + a.role.replace('_', ' ') : '' }}</span>
                    </span>
                    <span class="text-right">
                      <span class="block font-semibold text-ink">{{ a.availablePaise | rupees }}</span>
                      <span class="block text-xs text-teal-700 group-hover:text-teal-600">View statement</span>
                    </span>
                  </a>
                </li>
              } @empty {
                <li class="py-3 text-sm text-muted">No active accounts.</li>
              }
            </ul>
            @if (deposits().length) {
              <h3 class="mt-4 text-sm font-semibold text-muted">Deposits</h3>
              <ul class="mt-2 divide-y divide-line">
                @for (a of deposits(); track a.accountNo) {
                  <li class="flex items-center justify-between py-3 text-sm">
                    <span><span class="font-semibold text-navy-900">{{ kind(a.kind) }}</span> <span class="text-muted">· {{ four(a.accountNo) }} · {{ a.interestRate }}% a year</span></span>
                    <span class="text-right"><span class="block font-semibold text-ink">{{ a.balancePaise | rupees }}</span>
                      @if (a.maturityOn) { <span class="block text-xs text-muted">Matures {{ a.maturityOn | date: 'd MMM y' }}</span> }</span>
                  </li>
                }
              </ul>
            }
          }
        </section>

        <section class="rounded-xl bg-white p-5 shadow-card" aria-labelledby="cards-title">
          <div class="flex items-baseline justify-between">
            <h2 id="cards-title" class="text-base font-bold text-navy-900">Cards</h2>
            <a routerLink="/cards" class="text-sm font-semibold text-teal-700 hover:text-teal-600">All cards</a>
          </div>
          <ul class="mt-4 grid gap-3 sm:grid-cols-2">
            @for (c of cards(); track c.cardId) {
              <li class="rounded-lg border border-line p-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-muted">{{ c.kind }} card · {{ c.network }}</p>
                <p class="mt-1 font-mono text-ink">{{ c.number }}</p>
                @if (c.kind === 'credit') {
                  <p class="mt-2 text-sm text-muted">Due <strong class="text-ink">{{ c.outstandingPaise | rupees }}</strong> of {{ c.limitPaise | rupees }}</p>
                } @else {
                  <p class="mt-2 text-sm text-muted">{{ c.status === 'active' ? 'Active' : c.status }}</p>
                }
              </li>
            } @empty {
              <li class="text-sm text-muted">No cards yet.</li>
            }
          </ul>
        </section>
      </div>

      <aside class="space-y-4" aria-labelledby="offers-title">
        <div class="flex items-baseline justify-between">
          <h2 id="offers-title" class="text-base font-bold text-navy-900">Offers for you</h2>
          @if (!personalised()) { <a routerLink="/profile" class="text-xs font-semibold text-teal-700 hover:text-teal-600">Why these?</a> }
        </div>
        @for (o of offers(); track o.slug) {
          <article class="rounded-xl bg-white p-4 shadow-card" [attr.data-offer]="o.slug">
            <p class="text-xs font-semibold uppercase tracking-wide text-teal-700">{{ o.partner }}</p>
            <h3 class="mt-1 font-semibold text-navy-900">{{ o.title }}</h3>
            @if (o.description) { <p class="mt-1 text-sm text-muted">{{ o.description }}</p> }
            @if (o.code) { <p class="mt-2 text-xs text-muted">Code <span class="rounded bg-navy-50 px-1.5 py-0.5 font-mono text-ink">{{ o.code }}</span></p> }
            <p class="mt-2 text-xs text-muted">Till {{ o.endAt | date: 'd MMM y' }}</p>
            <div class="mt-3 flex gap-3">
              @if (o.cta) {
                <a [href]="href(o.cta.href)" (click)="respond(o, 'clicked')" target="_blank" rel="noopener"
                   class="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 hover:text-white">{{ o.cta.label }}</a>
              }
              <button type="button" (click)="respond(o, 'dismissed')" class="text-xs font-semibold text-muted hover:text-ink">Not interested</button>
            </div>
          </article>
        } @empty {
          <p class="rounded-xl bg-white p-4 text-sm text-muted shadow-card">No offers right now.</p>
        }
      </aside>
    </div>
  `,
})
export class DashboardPage implements OnInit {
  private readonly api = inject(Api);

  protected readonly profile = signal<Profile | null>(null);
  protected readonly accounts = signal<Account[]>([]);
  protected readonly cards = signal<Card[]>([]);
  protected readonly offers = signal<Offer[]>([]);
  protected readonly personalised = signal(true);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly operative = computed(() => this.accounts().filter((a) => !DEPOSIT_KINDS.has(a.kind)));
  protected readonly deposits = computed(() => this.accounts().filter((a) => DEPOSIT_KINDS.has(a.kind)));
  protected readonly totalAvailable = computed(() => this.operative().reduce((s, a) => s + a.availablePaise, 0));
  protected readonly greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  });
  /** Banks remind about re-KYC in the last three months before it is due. */
  protected readonly rekycDue = computed(() => {
    const due = this.profile()?.rekycDueOn;
    return due && new Date(due).getTime() - Date.now() < 90 * 86_400_000 ? due : null;
  });
  protected readonly kind = (k: string) => ACCOUNT_KIND[k] ?? k;
  protected readonly four = lastFour;

  async ngOnInit() {
    try {
      const [profile, accounts, cards] = await Promise.all([this.api.me(), this.api.accounts(), this.api.cards()]);
      this.profile.set(profile);
      this.accounts.set(accounts);
      this.cards.set(cards);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.loading.set(false);
    }
    // Offers are extra: if they fail, the page still works.
    const o = await this.api.offers(3).catch(() => null);
    if (o) {
      this.offers.set(o.offers);
      this.personalised.set(o.personalised);
    }
  }

  protected href(h: string) {
    return h.startsWith('/') ? PUBLIC_SITE.replace(/\/$/, '') + h : h;
  }

  protected respond(o: Offer, response: 'clicked' | 'dismissed') {
    void this.api.offerResponse(o.slug, response).catch(() => undefined);
    if (response === 'dismissed') this.offers.update((list) => list.filter((x) => x.slug !== o.slug));
  }
}
