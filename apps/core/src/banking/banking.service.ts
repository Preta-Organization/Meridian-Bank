import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnprocessableEntityException } from "@nestjs/common";
import { newTxnRef } from "../common/ids.js";
import { Db } from "../db/db.service.js";
import { AuditService } from "../gateway/audit.service.js";
import type { BankRequest } from "../gateway/request.js";
import { OtpService } from "../identity/otp.service.js";

const COOLING_LIMIT_PAISE = 1_000_000;  // ₹10,000 to a payee still in its cooling period
const PER_TRANSFER_LIMIT_PAISE = 20_000_000; // ₹2 lakh per transfer

const mask = (s: string | null, keep = 4) => (s ? `${"•".repeat(Math.max(0, s.length - keep))}${s.slice(-keep)}` : null);
const maskEmail = (e: string | null) => (e ? e.replace(/^(.).*(@.*)$/, "$1•••$2") : null);

@Injectable()
export class BankingService {
  constructor(private readonly db: Db, private readonly otp: OtpService, private readonly audit: AuditService) {}

  async profile(customerId: string) {
    const c = await this.db.one<Record<string, unknown> & { email: string | null; mobile: string | null; full_name: string }>(
      `select c.customer_id, c.full_name, c.email, c.mobile, c.segment, c.value_segment, c.city, c.home_branch_ifsc,
              c.joined_on, c.language, k.status as kyc_status, k.rekyc_due_on,
              -- The login before this one (a login starts a session family; refreshes add rows to it).
              (select min(s.created_at) from identity.sessions s where s.customer_id = c.customer_id
               group by s.family_id order by min(s.created_at) desc offset 1 limit 1) as previous_login_at
       from core.customers c
       left join core.kyc k using (customer_id)
       where c.customer_id = $1`, [customerId],
    );
    if (!c) throw new NotFoundException();
    return {
      customerId: c.customer_id, fullName: c.full_name, firstName: c.full_name.split(" ")[0],
      email: maskEmail(c.email), mobile: mask(c.mobile), segment: c.segment, valueSegment: c.value_segment,
      city: c.city, homeBranchIfsc: c.home_branch_ifsc, customerSince: c.joined_on, language: c.language,
      kycStatus: c.kyc_status, rekycDueOn: c.rekyc_due_on, previousLoginAt: c.previous_login_at,
    };
  }

  accounts(customerId: string) {
    return this.db.many(
      `select a.account_no as "accountNo", a.kind, a.product_slug as "productSlug", a.status, a.currency,
              a.balance_paise as "balancePaise", a.balance_paise - a.lien_paise as "availablePaise",
              a.interest_rate as "interestRate", a.branch_ifsc as "ifsc", a.opened_on as "openedOn",
              a.maturity_on as "maturityOn", h.role
       from core.account_holders h join core.accounts a using (account_no)
       where h.customer_id = $1 and a.status <> 'closed' order by a.opened_on`, [customerId],
    );
  }

  /** Statement: newest first, 20 at a time; pass the last entryId as `before` for the next page. */
  async statement(customerId: string, accountNo: string, before?: number, limit = 20) {
    await this.ownAccount(customerId, accountNo);
    const rows = await this.db.many<{ entryId: number }>(
      `select l.entry_id as "entryId", l.posted_at as "postedAt", t.reference, t.kind, t.channel, t.narration, t.category,
              l.direction, l.amount_paise as "amountPaise", l.balance_after_paise as "balanceAfterPaise", t.status
       from core.ledger_entries l join core.transactions t using (txn_id)
       where l.account_no = $1 and ($2::bigint is null or l.entry_id < $2)
       order by l.entry_id desc limit $3`,
      [accountNo, before ?? null, Math.min(limit, 100)],
    );
    return { entries: rows, nextBefore: rows.length === limit ? rows.at(-1)!.entryId : null };
  }

  cards(customerId: string) {
    return this.db.many(
      `select card_id as "cardId", kind, product_slug as "productSlug", network, '•••• ' || last4 as "number",
              status, expires_on as "expiresOn", limit_paise as "limitPaise", outstanding_paise as "outstandingPaise",
              international_enabled as "international", contactless_enabled as "contactless", online_enabled as "online"
       from core.cards where customer_id = $1 and status <> 'expired' order by created_at`, [customerId],
    );
  }

  beneficiaries(customerId: string) {
    return this.db.many(
      `select beneficiary_id as "beneficiaryId", nickname, account_no as "accountNo", ifsc,
              cooling_until as "coolingUntil", cooling_until > now() as "inCooling"
       from core.beneficiaries where customer_id = $1 order by created_at`, [customerId],
    );
  }

  async addBeneficiary(req: BankRequest, customerId: string, b: { nickname: string; accountNo: string; ifsc: string; challengeId: string; otp: string }) {
    await this.otp.verify(customerId, b.challengeId, b.otp, "add_beneficiary");
    const row = await this.db.one(
      `insert into core.beneficiaries (customer_id, nickname, account_no, ifsc) values ($1,$2,$3,$4)
       on conflict (customer_id, account_no) do nothing
       returning beneficiary_id as "beneficiaryId", nickname, account_no as "accountNo", ifsc, cooling_until as "coolingUntil"`,
      [customerId, b.nickname, b.accountNo, b.ifsc],
    );
    if (!row) throw new BadRequestException("This payee is already added.");
    await this.audit.write(req, { action: "beneficiary.add", outcome: "ok", target: b.accountNo.slice(-4) });
    return row;
  }

  /**
   * Fund transfer. Money to another Meridian account moves between the two accounts; money to any
   * other account goes to the NEFT / IMPS clearing account. Debits always equal credits.
   */
  async transfer(req: BankRequest, customerId: string, t: { fromAccount: string; beneficiaryId: string; amountPaise: number; remarks?: string; challengeId: string; otp: string }) {
    if (t.amountPaise > PER_TRANSFER_LIMIT_PAISE) throw new UnprocessableEntityException("Above the ₹2 lakh limit per transfer.");
    const ben = await this.db.one<{ account_no: string; nickname: string; in_cooling: boolean }>(
      `select account_no, nickname, cooling_until > now() as in_cooling from core.beneficiaries where beneficiary_id = $1 and customer_id = $2`,
      [t.beneficiaryId, customerId],
    );
    if (!ben) throw new NotFoundException("Payee not found.");
    if (ben.in_cooling && t.amountPaise > COOLING_LIMIT_PAISE) {
      throw new UnprocessableEntityException("New payee: up to ₹10,000 until the 30-minute cooling period ends.");
    }
    await this.ownAccount(customerId, t.fromAccount);
    await this.otp.verify(customerId, t.challengeId, t.otp, "transfer");

    const result = await this.db.tx(async (c) => {
      // Lock both accounts in a fixed order so two transfers cannot deadlock.
      const internal = await this.db.one<{ account_no: string }>(`select account_no from core.accounts where account_no = $1 and status = 'active'`, [ben.account_no], c);
      const lockOrder = [t.fromAccount, internal?.account_no].filter(Boolean).sort() as string[];
      const locked = new Map<string, { balance_paise: number; status: string; freeze_status: string; kind: string; lien_paise: number }>();
      for (const no of lockOrder) {
        const r = await this.db.one<{ balance_paise: number; status: string; freeze_status: string; kind: string; lien_paise: number }>(
          `select balance_paise, status, freeze_status, kind, lien_paise from core.accounts where account_no = $1 for update`, [no], c,
        );
        locked.set(no, r!);
      }
      const from = locked.get(t.fromAccount)!;
      if (from.status !== "active" || ["debit", "total"].includes(from.freeze_status)) throw new ForbiddenException("This account cannot send money right now.");
      if (["fd", "rd"].includes(from.kind)) throw new BadRequestException("Transfers are not allowed from a deposit account.");
      if (from.balance_paise - from.lien_paise < t.amountPaise) throw new UnprocessableEntityException("Not enough balance.");
      if (internal && internal.account_no === t.fromAccount) throw new BadRequestException("Cannot send money to the same account.");

      const reference = newTxnRef();
      const txn = await this.db.one<{ txn_id: string }>(
        `insert into core.transactions (reference, kind, channel, status, narration, customer_id)
         values ($1, 'transfer', 'netbanking', 'posted', $2, $3) returning txn_id`,
        [reference, `To ${ben.nickname}${t.remarks ? ` · ${t.remarks}` : ""}`.slice(0, 140), customerId], c,
      );
      const fromAfter = from.balance_paise - t.amountPaise;
      await this.db.many(`update core.accounts set balance_paise = $2 where account_no = $1`, [t.fromAccount, fromAfter], c);
      await this.db.many(
        `insert into core.ledger_entries (txn_id, account_no, direction, amount_paise, balance_after_paise) values ($1,$2,'D',$3,$4)`,
        [txn!.txn_id, t.fromAccount, t.amountPaise, fromAfter], c,
      );
      if (internal) {
        const to = locked.get(internal.account_no)!;
        const toAfter = to.balance_paise + t.amountPaise;
        await this.db.many(`update core.accounts set balance_paise = $2 where account_no = $1`, [internal.account_no, toAfter], c);
        await this.db.many(
          `insert into core.ledger_entries (txn_id, account_no, direction, amount_paise, balance_after_paise) values ($1,$2,'C',$3,$4)`,
          [txn!.txn_id, internal.account_no, t.amountPaise, toAfter], c,
        );
      } else {
        await this.db.many(
          `insert into core.ledger_entries (txn_id, gl_code, direction, amount_paise) values ($1,'GL-NEFT_CLEARING','C',$2)`,
          [txn!.txn_id, t.amountPaise], c,
        );
      }
      await this.audit.write(req, { action: "transfer.create", outcome: "ok", target: reference, detail: { amountPaise: t.amountPaise, internal: !!internal } }, c);
      return { reference, status: "posted", amountPaise: t.amountPaise, balanceAfterPaise: fromAfter, route: internal ? "within Meridian" : "NEFT / IMPS" };
    });
    return result;
  }

  consents(customerId: string) {
    return this.db.many(
      `select purpose, granted, decided_at as "decidedAt", source from channel.consents where customer_id = $1 order by purpose`,
      [customerId],
    );
  }

  /** Changes consent. Every change is audited; marketing also updates the contact preference. */
  async updateConsents(req: BankRequest, customerId: string, changes: Partial<Record<"personalisation" | "marketing" | "analytics" | "partner_sharing", boolean>>) {
    const entries = Object.entries(changes).filter(([, v]) => v !== undefined) as [string, boolean][];
    await this.db.tx(async (c) => {
      for (const [purpose, granted] of entries) {
        await this.db.many(
          `insert into channel.consents (customer_id, purpose, granted, notice_version, source) values ($1, $2, $3, 'v1', 'netbanking')
           on conflict (customer_id, purpose) do update set granted = excluded.granted, source = 'netbanking', decided_at = now()
           where channel.consents.granted is distinct from excluded.granted`,
          [customerId, purpose, granted], c,
        );
      }
      if (changes.marketing !== undefined) {
        await this.db.many(
          `insert into channel.preferences (customer_id, marketing_opt_in) values ($1, $2)
           on conflict (customer_id) do update set marketing_opt_in = excluded.marketing_opt_in, updated_at = now()`,
          [customerId, changes.marketing], c,
        );
      }
      await this.audit.write(req, { action: "consent.change", outcome: "ok", detail: Object.fromEntries(entries) }, c);
    });
    return this.consents(customerId);
  }

  private async ownAccount(customerId: string, accountNo: string) {
    const ok = await this.db.one(`select 1 from core.account_holders where customer_id = $1 and account_no = $2`, [customerId, accountNo]);
    if (!ok) throw new NotFoundException("Account not found.");
  }
}
