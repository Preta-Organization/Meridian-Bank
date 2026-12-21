import { Component, input } from '@angular/core';

/** Same mark as the website's Logo component. */
@Component({
  selector: 'mb-logo',
  template: `
    <span class="flex items-center gap-2.5 shrink-0">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="16" [attr.fill]="light() ? '#fff' : '#0a2240'" />
        <path d="M18 3c-5.5 4-8 9-8 15s2.5 11 8 15" fill="none" stroke="#00a69c" stroke-width="3" stroke-linecap="round" />
        <path d="M18 3c5.5 4 8 9 8 15s-2.5 11-8 15" fill="none" [attr.stroke]="light() ? '#0a2240' : '#fff'" stroke-width="2" stroke-linecap="round" opacity=".7" />
        <path d="M4 18h28" stroke="#f2b233" stroke-width="2.5" stroke-linecap="round" />
      </svg>
      <span class="leading-none">
        <span class="block text-xl font-extrabold tracking-tight" [class]="light() ? 'text-white' : 'text-navy-900'">Meridian</span>
        <span class="block text-[10px] font-semibold uppercase tracking-[0.18em]" [class]="light() ? 'text-teal-100' : 'text-teal-600'">NetBanking</span>
      </span>
    </span>
  `,
})
export class Logo {
  readonly light = input(false);
}
