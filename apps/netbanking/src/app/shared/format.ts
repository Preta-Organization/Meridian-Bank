import { Pipe, PipeTransform } from '@angular/core';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });

/** Amounts arrive in paise (whole numbers); shown as rupees with Indian grouping: ₹1,25,000.00 */
@Pipe({ name: 'rupees' })
export class RupeesPipe implements PipeTransform {
  transform(paise: number | null | undefined): string {
    return paise === null || paise === undefined ? '—' : inr.format(paise / 100);
  }
}

export const ACCOUNT_KIND: Record<string, string> = {
  savings: 'Savings account', salary: 'Salary account', current: 'Current account', fd: 'Fixed deposit',
  rd: 'Recurring deposit', nre: 'NRE account', nro: 'NRO account', fcnr: 'FCNR deposit',
};

/** "DEMO-0123456789" → "XX6789", the way bank statements show it. */
export function lastFour(accountNo: string) {
  return 'XX' + accountNo.slice(-4);
}
