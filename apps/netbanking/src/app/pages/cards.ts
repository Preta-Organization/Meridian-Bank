import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, Card, errorMessage } from '../core/api';
import { RupeesPipe } from '../shared/format';

@Component({
  selector: 'mb-cards',
  imports: [RupeesPipe, DatePipe],
  template: `
    <h1 class="text-2xl font-bold text-navy-900">Cards</h1>
    @if (error(); as e) { <p class="mt-4 text-sm text-red-700" role="alert">{{ e }}</p> }
    <div class="mt-6 grid gap-6 md:grid-cols-2">
      @for (c of cards(); track c.cardId) {
        <article class="rounded-xl bg-white p-5 shadow-card">
          <div class="rounded-lg p-5 text-navy-100" [class]="c.kind === 'credit' ? 'bg-navy-900' : 'bg-teal-700'">
            <div class="flex justify-between text-xs uppercase tracking-wide">
              <span class="text-white">Meridian {{ c.kind }}</span><span class="text-white">{{ c.network }}</span>
            </div>
            <p class="mt-8 font-mono text-lg tracking-widest text-white">{{ c.number }}</p>
            <p class="mt-2 text-xs">Valid till {{ c.expiresOn | date: 'MM/yy' }}</p>
          </div>
          @if (c.kind === 'credit') {
            <dl class="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt class="text-muted">Amount due</dt><dd class="font-semibold text-ink">{{ c.outstandingPaise | rupees }}</dd></div>
              <div><dt class="text-muted">Available limit</dt><dd class="font-semibold text-ink">{{ (c.limitPaise ?? 0) - (c.outstandingPaise ?? 0) | rupees }}</dd></div>
            </dl>
          }
          <h2 class="mt-5 text-sm font-semibold text-navy-900">Where this card works</h2>
          <ul class="mt-2 divide-y divide-line text-sm">
            <li class="flex justify-between py-2"><span class="text-ink">Online payments</span><span [class]="c.online ? 'text-teal-700' : 'text-muted'">{{ c.online ? 'On' : 'Off' }}</span></li>
            <li class="flex justify-between py-2"><span class="text-ink">Tap to pay</span><span [class]="c.contactless ? 'text-teal-700' : 'text-muted'">{{ c.contactless ? 'On' : 'Off' }}</span></li>
            <li class="flex justify-between py-2"><span class="text-ink">International</span><span [class]="c.international ? 'text-teal-700' : 'text-muted'">{{ c.international ? 'On' : 'Off' }}</span></li>
          </ul>
          <p class="mt-3 text-xs text-muted">Status: {{ c.status }}. To block a lost card, call 1800 000 0000 (demo number).</p>
        </article>
      } @empty {
        @if (!loading()) { <p class="text-sm text-muted">You have no cards yet.</p> }
      }
    </div>
  `,
})
export class CardsPage implements OnInit {
  private readonly api = inject(Api);
  protected readonly cards = signal<Card[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  async ngOnInit() {
    try {
      this.cards.set(await this.api.cards());
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}
