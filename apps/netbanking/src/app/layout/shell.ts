import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PUBLIC_SITE } from '../core/env';
import { Session } from '../core/session';
import { Logo } from '../shared/logo';

@Component({
  selector: 'mb-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo],
  template: `
    <header class="bg-navy-900 text-navy-100">
      <div class="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <a routerLink="/dashboard" class="text-navy-100 hover:text-white" aria-label="Overview"><mb-logo [light]="true" /></a>
        <nav class="hidden flex-1 items-center gap-1 md:flex" aria-label="Main">
          @for (item of nav; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="bg-navy-800 text-white" [routerLinkActiveOptions]="{ exact: false }"
               class="rounded-md px-3 py-2 text-sm font-medium text-navy-100 hover:bg-navy-800 hover:text-white">{{ item.label }}</a>
          }
        </nav>
        <div class="ml-auto flex items-center gap-3">
          <a [href]="site" class="hidden text-sm font-medium text-navy-100 hover:text-white sm:block">Meridian website</a>
          <span class="hidden text-xs text-navy-100 sm:block">Customer ID <strong class="text-white">{{ session.customerId() }}</strong></span>
          <button type="button" (click)="session.end('logout')"
                  class="rounded-md border border-navy-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-navy-800 hover:text-white">Log out</button>
        </div>
      </div>
      <nav class="flex gap-1 overflow-x-auto border-t border-navy-800 px-2 py-1 md:hidden" aria-label="Main">
        @for (item of nav; track item.path) {
          <a [routerLink]="item.path" routerLinkActive="bg-navy-800 text-white"
             class="shrink-0 rounded-md px-3 py-2 text-sm text-navy-100 hover:text-white">{{ item.label }}</a>
        }
        <a [href]="site" class="shrink-0 rounded-md px-3 py-2 text-sm text-navy-100 hover:text-white">Meridian website</a>
      </nav>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <router-outlet />
    </main>

    <footer class="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted">
      Meridian Demo Bank is fictional. No real money, cards or accounts. Never enter real banking details here.
    </footer>

    @if (session.secondsLeft(); as left) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4" role="presentation">
        <div role="alertdialog" aria-modal="true" aria-labelledby="idle-title" aria-describedby="idle-text"
             class="w-full max-w-sm rounded-xl bg-white p-6 shadow-pop">
          <h2 id="idle-title" class="text-lg font-bold text-navy-900">Are you still there?</h2>
          <p id="idle-text" class="mt-2 text-sm text-muted">
            For your safety we will log you out in <strong class="text-ink" aria-live="polite">{{ left }} seconds</strong>.
          </p>
          <div class="mt-5 flex gap-3">
            <button type="button" (click)="session.stay()" autofocus
                    class="flex-1 rounded-md bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 hover:text-white">Stay logged in</button>
            <button type="button" (click)="session.end('logout')"
                    class="flex-1 rounded-md border border-line px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-navy-50 hover:text-navy-900">Log out</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class Shell {
  protected readonly session = inject(Session);
  /** Back to the public website; the login cookies are shared, so the website shows the visitor as logged in. */
  protected readonly site = PUBLIC_SITE;
  protected readonly nav = [
    { path: '/dashboard', label: 'Overview' },
    { path: '/transfer', label: 'Send money' },
    { path: '/cards', label: 'Cards' },
    { path: '/profile', label: 'Profile and privacy' },
  ];
}
