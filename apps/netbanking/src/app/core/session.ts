import { Injectable, NgZone, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Api } from './api';

/** Like most Indian banks: warn after 4 minutes without activity, log out at 5. */
export const IDLE_WARN_MS = 4 * 60_000;
export const IDLE_LOGOUT_MS = 5 * 60_000;
/** The access cookie lasts 15 minutes; while the customer is active, renew it a little before. */
const RENEW_EVERY_MS = 12 * 60_000;
const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

export type EndReason = 'logout' | 'timeout' | 'expired';

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);

  readonly customerId = signal<string | null>(null);
  /** Seconds left before automatic logout, while the warning is open; null otherwise. */
  readonly secondsLeft = signal<number | null>(null);

  private lastActive = Date.now();
  private lastRenew = Date.now();
  private timer: ReturnType<typeof setInterval> | null = null;
  private ending = false;
  private readonly onActivity = () => {
    if (this.secondsLeft() === null) this.lastActive = Date.now();
  };

  /** Used by the route guard: true when the cookies still hold a session (renewing it if needed). */
  async ensure(): Promise<boolean> {
    if (this.customerId()) return true;
    try {
      const s = await this.api.session();
      this.start(s.customerId);
      return true;
    } catch {
      return false;
    }
  }

  start(customerId: string) {
    this.customerId.set(customerId);
    this.ending = false;
    this.lastActive = this.lastRenew = Date.now();
    if (this.timer) return;
    this.zone.runOutsideAngular(() => {
      for (const e of ACTIVITY) window.addEventListener(e, this.onActivity, { passive: true, capture: true });
      document.addEventListener('visibilitychange', this.tick);
      this.timer = setInterval(this.tick, 1000);
    });
  }

  /** "Stay logged in" in the warning. */
  async stay() {
    this.lastActive = Date.now();
    this.secondsLeft.set(null);
    await this.renew();
  }

  /** Ends the session on the server too, then goes to the login page with the reason. */
  async end(reason: EndReason) {
    if (this.ending) return;
    this.ending = true;
    this.stop();
    if (reason !== 'expired') await this.api.logout().catch(() => undefined);
    this.customerId.set(null);
    await this.router.navigate(['/login'], { queryParams: { reason } });
  }

  private readonly tick = () => {
    if (!this.customerId()) return;
    const idle = Date.now() - this.lastActive;
    if (idle >= IDLE_LOGOUT_MS) {
      this.zone.run(() => this.end('timeout'));
    } else if (idle >= IDLE_WARN_MS) {
      this.secondsLeft.set(Math.ceil((IDLE_LOGOUT_MS - idle) / 1000));
    } else {
      if (this.secondsLeft() !== null) this.secondsLeft.set(null);
      if (Date.now() - this.lastRenew >= RENEW_EVERY_MS) void this.renew();
    }
  };

  private async renew() {
    this.lastRenew = Date.now();
    try {
      await this.api.refresh();
    } catch {
      this.zone.run(() => this.end('expired'));
    }
  }

  private stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const e of ACTIVITY) window.removeEventListener(e, this.onActivity, { capture: true });
    document.removeEventListener('visibilitychange', this.tick);
    this.secondsLeft.set(null);
  }
}

