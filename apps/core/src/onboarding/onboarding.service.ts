import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { cityInfo } from "../common/cities.js";
import { digits, letter, newAccountNo, newApplicationRef, newCustomerId, newTxnRef } from "../common/ids.js";
import { DEMO_OTP, DEMO_PASSWORD } from "../config.js";
import { Db, type Tx } from "../db/db.service.js";
import { AuditService } from "../gateway/audit.service.js";
import type { BankRequest } from "../gateway/request.js";
import { hashPassword } from "../identity/identity.service.js";
import { age, type ConsentBody, type Details, type FundingBody, type KycBody, PERSONAS } from "./onboarding.schemas.js";

const STEPS = ["started", "mobile_verified", "details_done", "kyc_done", "consent_done", "submitted"] as const;
type Status = (typeof STEPS)[number];
type Application = {
  application_id: string; reference: string; product_slug: string; status: Status | "expired"; mobile: string;
  otp_attempts: number; details: Details; kyc: { method: string; panMasked: string; aadhaarLast4: string };
  consents: z.infer<typeof ConsentBody>; initial_deposit_paise: number; customer_id: string | null; expired: boolean;
};

const MIN_BALANCE_PAISE = 1_000_000; // ₹10,000 average monthly balance
const SAVINGS_RATE = 3.0;

@Injectable()
export class OnboardingService {
  constructor(private readonly db: Db, private readonly audit: AuditService) {}

  async start(req: BankRequest, mobile: string, productSlug?: string) {
    const row = await this.db.one<{ application_id: string; reference: string }>(
      `insert into channel.onboarding_applications (reference, mobile, product_slug)
       values ($1, $2, coalesce($3, 'advantage-savings')) returning application_id, reference`,
      [newApplicationRef(), mobile, productSlug ?? null],
    );
    await this.audit.write(req, { action: "onboarding.start", outcome: "ok", target: row!.reference });
    return { applicationId: row!.application_id, reference: row!.reference, otpHint: `Demo OTP: ${DEMO_OTP}`, next: "verify-mobile" };
  }

  async verifyMobile(req: BankRequest, id: string, otp: string) {
    const app = await this.load(id, "started");
    if (otp !== DEMO_OTP) {
      const r = await this.db.one<{ otp_attempts: number }>(
        `update channel.onboarding_applications
           set otp_attempts = otp_attempts + 1, status = case when otp_attempts + 1 >= 3 then 'expired' else status end
         where application_id = $1 returning otp_attempts`, [id],
      );
      await this.audit.write(req, { action: "onboarding.mobile_otp", outcome: "denied", target: app.reference });
      throw new UnauthorizedException(r!.otp_attempts >= 3 ? "Too many wrong OTPs. Please start again." : "Wrong OTP.");
    }
    await this.setStatus(id, "mobile_verified");
    return { status: "mobile_verified", next: "details" };
  }

  async saveDetails(id: string, details: Details) {
    await this.load(id, "mobile_verified");
    await this.db.many(`update channel.onboarding_applications set details = $2 where application_id = $1`, [id, details]);
    await this.setStatus(id, "details_done");
    return { status: "details_done", next: "kyc" };
  }

  async saveKyc(id: string, body: z.infer<typeof KycBody>) {
    await this.load(id, "details_done");
    // Demo KYC: always passes. The masked PAN and Aadhaar digits are invented, never asked for.
    const kyc = { method: body.method, panMasked: `XXXXX${digits(4)}${letter()}`, aadhaarLast4: digits(4), result: "verified" };
    await this.db.many(`update channel.onboarding_applications set kyc = $2 where application_id = $1`, [id, kyc]);
    await this.setStatus(id, "kyc_done");
    return { status: "kyc_done", kyc: { method: kyc.method, panMasked: kyc.panMasked, result: kyc.result }, next: "consent" };
  }

  async saveConsents(id: string, consents: z.infer<typeof ConsentBody>) {
    await this.load(id, "kyc_done");
    await this.db.many(`update channel.onboarding_applications set consents = $2 where application_id = $1`, [id, consents]);
    await this.setStatus(id, "consent_done");
    return { status: "consent_done", next: "funding or submit" };
  }

  async saveFunding(id: string, body: z.infer<typeof FundingBody>) {
    await this.load(id, "consent_done");
    await this.db.many(`update channel.onboarding_applications set initial_deposit_paise = $2 where application_id = $1`, [id, body.amountPaise]);
    return { status: "consent_done", initialDepositPaise: body.amountPaise, next: "submit" };
  }

  async status(id: string) {
    const a = await this.load(id);
    return { reference: a.reference, status: a.status, customerId: a.customer_id };
  }

  /** Creates the full customer record in one transaction: CIF, KYC, address, account, card, UPI, consent, login. */
  async submit(req: BankRequest, id: string) {
    const passwordHash = await hashPassword(DEMO_PASSWORD);
    const result = await this.db.tx(async (c) => {
      const a = await this.load(id, "consent_done", c, true);
      const d = a.details;
      const city = cityInfo(d.city);
      const years = age(d.dateOfBirth);
      const nri = d.residentialStatus !== "resident";
      const persona = d.persona ?? derivePersona(d, years);
      const valueSegment = ["50L-1Cr", "1Cr+"].includes(d.incomeBand) ? "wealth" : ["10-25L", "25-50L"].includes(d.incomeBand) ? "affluent" : "mass";

      const customerId = await this.insertUnique(c, newCustomerId, (cid) => [
        `insert into core.customers (customer_id, full_name, email, persona, segment, city, city_tier, state, language, joined_on,
           date_of_birth, gender, marital_status, occupation, employer_type, income_band, residential_status, value_segment,
           home_branch_ifsc, mobile, mobile_verified, email_verified)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,current_date,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,true,false)
         on conflict (customer_id) do nothing returning customer_id`,
        [cid, d.fullName, d.email, persona, nri ? "nri" : "personal", city.city, city.tier, city.state, d.language,
          d.dateOfBirth, d.gender, d.maritalStatus ?? null, d.occupation, d.employerType ?? null, d.incomeBand,
          d.residentialStatus, valueSegment, city.ifsc, a.mobile],
      ]);

      const risk = nri ? "medium" : "low";
      await this.db.many(
        `insert into core.kyc (customer_id, kyc_type, status, ckyc_number, pan_masked, aadhaar_vault_ref, aadhaar_last4,
           risk_category, verified_on, rekyc_due_on, tax_residencies)
         values ($1, $2, 'verified', $3, $4, $5, $6, $7, current_date, current_date + make_interval(years => $8), $9)`,
        [customerId, a.kyc.method, `99${digits(12)}`, a.kyc.panMasked, randomUUID(), a.kyc.aadhaarLast4, risk,
          risk === "medium" ? 8 : 10, nri ? ["IN", "AE"] : ["IN"]], c,
      );
      for (const kind of ["permanent", "correspondence"]) {
        await this.db.many(
          `insert into core.addresses (customer_id, kind, line1, city, state, pincode, verified) values ($1,$2,$3,$4,$5,$6,true)`,
          [customerId, kind, d.addressLine1, city.city, city.state, d.pincode], c,
        );
      }

      const accountNo = await this.insertUnique(c, newAccountNo, (no) => [
        `insert into core.accounts (account_no, customer_id, kind, product_slug, scheme_code, branch_ifsc, balance_paise,
           interest_rate, opened_on, min_balance_paise, cheque_book)
         values ($1,$2,$3,$4,$5,$6,0,$7,current_date,$8,true) on conflict (account_no) do nothing returning account_no`,
        [no, customerId, nri ? "nre" : "savings", a.product_slug, nri ? "NREADV" : "SBADV", city.ifsc, SAVINGS_RATE, MIN_BALANCE_PAISE],
      ]);
      await this.db.many(`insert into core.account_holders (account_no, customer_id, role) values ($1, $2, 'primary')`, [accountNo, customerId], c);

      await this.db.many(
        `insert into core.cards (customer_id, account_no, kind, product_slug, network, last4, status, expires_on,
           token_ref, international_enabled, atm_limit_paise, pos_limit_paise, online_limit_paise)
         values ($1,$2,'debit','meridian-debit','RuPay',$3,'active',
           (date_trunc('month', current_date) + interval '5 years 1 month' - interval '1 day')::date,
           $4,false,5000000,20000000,10000000)`,
        [customerId, accountNo, digits(4), randomUUID()], c,
      );

      const handle = d.fullName.split(" ")[0]!.toLowerCase().replace(/[^a-z]/g, "").slice(0, 12) || "user";
      const vpa = await this.insertUnique(c, () => `${handle}${digits(4)}@meridian`, (v) => [
        `insert into core.vpas (vpa, customer_id, account_no, is_default) values ($1,$2,$3,true) on conflict (vpa) do nothing returning vpa`,
        [v, customerId, accountNo],
      ]);

      const consentRows: [string, boolean][] = [
        ["personalisation", a.consents.personalisation], ["marketing", a.consents.marketing],
        ["analytics", a.consents.analytics], ["partner_sharing", a.consents.partnerSharing],
      ];
      for (const [purpose, granted] of consentRows) {
        await this.db.many(
          `insert into channel.consents (customer_id, purpose, granted, notice_version, source) values ($1,$2,$3,'v1','website')`,
          [customerId, purpose, granted], c,
        );
      }
      await this.db.many(
        `insert into channel.enrolments (customer_id, netbanking_enrolled, netbanking_since, sms_alerts, email_alerts, e_statement)
         values ($1, true, current_date, true, true, true)`, [customerId], c,
      );
      await this.db.many(
        `insert into channel.preferences (customer_id, language, marketing_opt_in) values ($1,$2,$3)`,
        [customerId, d.language, a.consents.marketing], c,
      );
      await this.db.many(`insert into identity.customer_auth (customer_id, password_hash) values ($1, $2)`, [customerId, passwordHash], c);

      if (a.initial_deposit_paise > 0) await this.fund(c, customerId, accountNo, a.initial_deposit_paise);

      await this.db.many(
        `insert into crm.leads (customer_id, product_slug, source, status) values ($1,$2,'website','converted')`,
        [customerId, a.product_slug], c,
      );
      await this.db.many(
        `update channel.onboarding_applications set status = 'submitted', customer_id = $2 where application_id = $1`,
        [id, customerId], c,
      );
      await this.audit.write(req, { action: "onboarding.submit", outcome: "ok", actor: customerId, target: a.reference }, c);
      return { customerId, accountNo, ifsc: city.ifsc, vpa, initialDepositPaise: a.initial_deposit_paise };
    });
    return { ...result, demoPassword: DEMO_PASSWORD, next: "Log in with your customer ID and the demo password." };
  }

  /** Initial deposit: the bank's funding account is debited and the new account credited. */
  private async fund(c: Tx, customerId: string, accountNo: string, amount: number) {
    const t = await this.db.one<{ txn_id: string }>(
      `insert into core.transactions (reference, kind, channel, status, narration, customer_id)
       values ($1, 'deposit', 'netbanking', 'posted', 'Initial deposit while opening the account', $2) returning txn_id`,
      [newTxnRef(), customerId], c,
    );
    await this.db.many(`update core.accounts set balance_paise = balance_paise + $2 where account_no = $1`, [accountNo, amount], c);
    await this.db.many(
      `insert into core.ledger_entries (txn_id, gl_code, direction, amount_paise) values ($1, 'GL-ONBOARDING_FUNDING', 'D', $2)`,
      [t!.txn_id, amount], c,
    );
    await this.db.many(
      `insert into core.ledger_entries (txn_id, account_no, direction, amount_paise, balance_after_paise) values ($1, $2, 'C', $3, $3)`,
      [t!.txn_id, accountNo, amount], c,
    );
  }

  /** Inserts with a random ID, trying again if that ID is already taken. */
  private async insertUnique(c: Tx, make: () => string, build: (id: string) => [string, unknown[]]) {
    for (let i = 0; i < 8; i++) {
      const [sql, params] = build(make());
      const row = await this.db.one<Record<string, string>>(sql, params, c);
      if (row) return Object.values(row)[0]!;
    }
    throw new ConflictException("Could not create a unique number. Please try again.");
  }

  private async load(id: string, step?: Status, client?: Tx, lock = false): Promise<Application> {
    const a = await this.db.one<Application>(
      `select *, expires_at < now() as expired from channel.onboarding_applications where application_id = $1 ${lock ? "for update" : ""}`,
      [id], client,
    );
    if (!a) throw new NotFoundException("Application not found.");
    if (a.status === "submitted") throw new ConflictException({ statusCode: 409, message: "This application is already complete.", customerId: a.customer_id });
    if (a.status === "expired" || a.expired) throw new BadRequestException("This application has expired. Please start again.");
    if (step && STEPS.indexOf(a.status as Status) < STEPS.indexOf(step)) {
      throw new BadRequestException(`Please finish the earlier steps first (now at: ${a.status}).`);
    }
    return a;
  }

  /** Moves forward only; editing an earlier step does not move the application back. */
  private async setStatus(id: string, status: Status) {
    await this.db.many(
      `update channel.onboarding_applications set status = $2
       where application_id = $1 and array_position($3::text[], status) < array_position($3::text[], $2)`,
      [id, status, STEPS],
    );
  }
}

/** For people who do not say: a rough persona from what they told us. */
function derivePersona(d: Details, years: number): (typeof PERSONAS)[number] {
  if (d.residentialStatus !== "resident") return "nri";
  if (years >= 60 || d.occupation === "retired") return "senior_citizen";
  if (d.occupation === "student") return "student";
  if (d.occupation === "self_employed_business") return "small_business";
  if (["50L-1Cr", "1Cr+"].includes(d.incomeBand)) return "hni";
  if (d.occupation.startsWith("salaried") && years < 35) return "young_salaried";
  if (d.maritalStatus === "married" && years < 45) return "family_home_buyer";
  return "new_to_bank";
}
