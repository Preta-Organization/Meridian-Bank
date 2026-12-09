import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type Profile = {
  customerId: string; fullName: string; firstName: string; email: string | null; mobile: string | null;
  segment: string; valueSegment: string | null; city: string | null; homeBranchIfsc: string | null;
  customerSince: string; language: string | null; kycStatus: string | null; rekycDueOn: string | null; previousLoginAt: string | null;
};
export type Account = {
  accountNo: string; kind: string; productSlug: string | null; status: string; currency: string;
  balancePaise: number; availablePaise: number; interestRate: number | null; ifsc: string;
  openedOn: string; maturityOn: string | null; role: string;
};
export type Entry = {
  entryId: number; postedAt: string; reference: string; kind: string; channel: string; narration: string | null;
  category: string | null; direction: 'D' | 'C'; amountPaise: number; balanceAfterPaise: number | null; status: string;
};
export type Card = {
  cardId: string; kind: 'credit' | 'debit' | 'prepaid'; productSlug: string | null; network: string; number: string;
  status: string; expiresOn: string; limitPaise: number | null; outstandingPaise: number | null;
  international: boolean; contactless: boolean; online: boolean;
};
export type Beneficiary = { beneficiaryId: string; nickname: string; accountNo: string; ifsc: string; coolingUntil: string; inCooling: boolean };
export type Challenge = { challengeId: string; expiresAt: string; otpHint: string };
export type Offer = {
  slug: string; title: string; partner: string; category: string; description: string | null; code: string | null;
  endAt: string; cta: { label: string; href: string } | null; score: number; reasons: string[];
};
export type Consent = { purpose: ConsentPurpose; granted: boolean; decidedAt: string; source: string };
export type ConsentPurpose = 'personalisation' | 'marketing' | 'analytics' | 'partner_sharing';
export type TransferResult = { reference: string; status: string; amountPaise: number; balanceAfterPaise: number; route: string };

/** The bank's message from a failed call, in words a customer can read. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const m = err.error?.message;
    if (Array.isArray(m)) return m.join(' ');
    if (typeof m === 'string') return m;
    if (err.status === 0) return 'We could not reach the bank. Check your connection and try again.';
    if (err.status === 429) return 'Too many tries. Please wait a minute.';
  }
  return 'Something went wrong. Please try again.';
}

/** Every call goes to /api on this site, which adds the gateway secret and forwards to core. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  private get<T>(path: string, params?: Record<string, string | number>) {
    return firstValueFrom(this.http.get<T>(`/api/${path}`, { params: params ? new HttpParams({ fromObject: params }) : undefined }));
  }
  private send<T>(method: 'POST' | 'PUT', path: string, body: unknown = {}) {
    return firstValueFrom(this.http.request<T>(method, `/api/${path}`, { body }));
  }

  demo() { return this.get<{ demoPassword: string; demoOtp: string }>('auth/demo'); }
  login(customerId: string, password: string) { return this.send<Challenge>('POST', 'auth/login', { customerId, password }); }
  verifyLogin(customerId: string, challengeId: string, otp: string) { return this.send<{ ok: true }>('POST', 'auth/otp', { customerId, challengeId, otp }); }
  session() { return this.get<{ customerId: string }>('auth/session'); }
  refresh() { return this.send<{ ok: true }>('POST', 'auth/refresh'); }
  logout() { return this.send<{ ok: true }>('POST', 'auth/logout'); }

  me() { return this.get<Profile>('me'); }
  consents() { return this.get<Consent[]>('me/consents'); }
  setConsents(changes: Partial<Record<ConsentPurpose, boolean>>) { return this.send<Consent[]>('PUT', 'me/consents', changes); }
  accounts() { return this.get<Account[]>('accounts'); }
  statement(accountNo: string, before?: number) {
    return this.get<{ entries: Entry[]; nextBefore: number | null }>(`accounts/${encodeURIComponent(accountNo)}/transactions`, before ? { before } : undefined);
  }
  cards() { return this.get<Card[]>('cards'); }
  offers(limit = 3) { return this.get<{ personalised: boolean; offers: Offer[] }>('offers', { limit }); }
  offerResponse(slug: string, response: 'clicked' | 'dismissed') { return this.send<void>('POST', `offers/${slug}/response`, { response }); }
  otp(purpose: 'transfer' | 'add_beneficiary') { return this.send<Challenge>('POST', 'otp', { purpose }); }
  beneficiaries() { return this.get<Beneficiary[]>('beneficiaries'); }
  addBeneficiary(b: { nickname: string; accountNo: string; ifsc: string; challengeId: string; otp: string }) {
    return this.send<Beneficiary>('POST', 'beneficiaries', b);
  }
  transfer(t: { fromAccount: string; beneficiaryId: string; amountPaise: number; remarks?: string; challengeId: string; otp: string }) {
    return this.send<TransferResult>('POST', 'transfers', t);
  }
}
