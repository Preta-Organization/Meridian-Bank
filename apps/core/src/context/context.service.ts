import { Injectable } from "@nestjs/common";
import { Db } from "../db/db.service.js";
import { TokensService } from "../identity/tokens.service.js";

/**
 * Builds the personalisation context from channel.personalisation_profile, the attribute contract
 * (docs/ATTRIBUTE_CONTRACT.md). No row means no personalisation consent: only that is sent.
 */
@Injectable()
export class ContextService {
  constructor(private readonly db: Db, private readonly tokens: TokensService) {}

  async attributes(customerId: string): Promise<Record<string, unknown>> {
    const row = await this.db.one<Record<string, unknown>>(
      `select * from channel.personalisation_profile where customer_id = $1`, [customerId],
    );
    if (!row) return { consent_personalisation: false };
    const { customer_id: _drop, ...attrs } = row;
    return { consent_personalisation: true, ...attrs };
  }

  async token(customerId: string) {
    const attributes = await this.attributes(customerId);
    return { attributes, token: await this.tokens.signContext(attributes) };
  }
}
