import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Db } from "../db/db.service.js";
import { CatalogueService, type Offer } from "./catalogue.service.js";
import { BASE_SCORE, CATEGORY_RULES, type Facts, OFFER_RULES } from "./rules.js";

const DISMISS_DAYS = 30;

export type Decision = Offer & { score: number; reasons: string[] };

@Injectable()
export class OffersService {
  constructor(private readonly db: Db, private readonly catalogue: CatalogueService) {}

  /** Ranked offers for a customer. With `log`, the ones returned are recorded as shown. */
  async decide(customerId: string, limit: number, log = true) {
    const [offers, facts, dismissed] = await Promise.all([this.catalogue.live(), this.facts(customerId), this.dismissed(customerId)]);
    const personalised = facts.attrs !== null;

    const decided: Decision[] = [];
    const excluded: { slug: string; why: string }[] = [];
    for (const o of offers) {
      const rules = [CATEGORY_RULES[o.category], OFFER_RULES[o.slug]].filter((r) => r !== undefined);
      const why =
        (dismissed.has(o.slug) ? "dismissed recently" : null) ??
        (o.cards.length && !o.cards.some((c) => facts.creditCards.includes(c)) ? "needs a card the customer does not hold" : null) ??
        rules.map((r) => r.eligible?.(facts) ?? null).find((x) => x !== null) ??
        null;
      if (why) { excluded.push({ slug: o.slug, why }); continue; }

      const fits = personalised ? rules.flatMap((r) => r.fit?.(facts.attrs!) ?? []) : [];
      decided.push({ ...o, score: BASE_SCORE + fits.reduce((s, f) => s + f.points, 0), reasons: fits.map((f) => f.reason) });
    }
    decided.sort((a, b) => b.score - a.score || b.startAt.localeCompare(a.startAt));
    const top = decided.slice(0, limit);

    const decisionId = randomUUID();
    if (log && top.length) {
      await this.db.many(
        `insert into crm.campaign_responses (customer_id, campaign_code, channel, response)
         select $1, unnest($2::text[]), 'netbanking', 'shown'`,
        [customerId, top.map((o) => o.slug)],
      );
    }
    return { decisionId, personalised, offers: top, excluded };
  }

  async respond(customerId: string, slug: string, response: "clicked" | "dismissed" | "applied", channel: "netbanking" | "website" | "app") {
    await this.db.many(
      `insert into crm.campaign_responses (customer_id, campaign_code, channel, response) values ($1, $2, $3, $4)`,
      [customerId, slug, channel, response],
    );
  }

  private async facts(customerId: string): Promise<Facts> {
    const row = await this.db.one<{ cards: string[]; home: boolean; vehicle: boolean; overdue: boolean }>(
      `select coalesce((select array_agg(product_slug) from core.cards where customer_id = $1 and kind = 'credit' and status = 'active'), '{}') as cards,
              exists (select from core.loans where customer_id = $1 and kind = 'home' and status <> 'closed') as home,
              exists (select from core.loans where customer_id = $1 and kind in ('car', 'two_wheeler') and status <> 'closed') as vehicle,
              exists (select from core.loans where customer_id = $1 and status <> 'closed' and (dpd > 0 or asset_class <> 'standard')) as overdue`,
      [customerId],
    );
    // The attribute contract view only has a row when personalisation consent was given.
    const attrs = await this.db.one<Record<string, unknown>>(`select * from channel.personalisation_profile where customer_id = $1`, [customerId]);
    return { creditCards: row!.cards, hasHomeLoan: row!.home, hasVehicleLoan: row!.vehicle, suppressCredit: row!.overdue, attrs: attrs ?? null };
  }

  private async dismissed(customerId: string) {
    const rows = await this.db.many<{ campaign_code: string }>(
      `select distinct campaign_code from crm.campaign_responses
       where customer_id = $1 and response = 'dismissed' and at > now() - make_interval(days => $2)`,
      [customerId, DISMISS_DAYS],
    );
    return new Set(rows.map((r) => r.campaign_code));
  }
}
