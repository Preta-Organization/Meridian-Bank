import { createHmac } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { Config } from "../config.js";
import { Db } from "../db/db.service.js";
import { TokensService } from "../identity/tokens.service.js";

/**
 * A stable pseudonymous ID for the context token: HMAC-SHA256 of the customer ID, 32 hex characters.
 * The same customer always gets the same uid (on every device and login), and it cannot be turned back into
 * the customer ID without the key.
 */
export function contextUid(secret: string, customerId: string): string {
  return createHmac("sha256", secret).update(customerId).digest("hex").slice(0, 32);
}

/**
 * Builds the personalisation context from channel.personalisation_profile, the attribute contract
 * (docs/ATTRIBUTE_CONTRACT.md). No row means no personalisation consent: only that is sent.
 */
@Injectable()
export class ContextService {
  constructor(private readonly db: Db, private readonly tokens: TokensService, private readonly config: Config) {}

  async attributes(customerId: string): Promise<Record<string, unknown>> {
    const row = await this.db.one<Record<string, unknown>>(
      `select * from channel.personalisation_profile where customer_id = $1`, [customerId],
    );
    if (!row) return { consent_personalisation: false };
    const { customer_id: _drop, ...attrs } = row;
    // uid only with consent, and only when the key is set.
    const secret = this.config.contextUidSecret;
    const uid = secret ? contextUid(secret, customerId) : undefined;
    // Demo only (PRETA_TEST_CLAIMS): a named test customer's connected-tool segment claims. Added after the
    // contract attributes and never over them; only with consent and a uid.
    const test = uid ? this.config.testClaims.get(uid) : undefined;
    const extra = test ? Object.fromEntries(Object.entries(test).filter(([k]) => !(k in attrs))) : {};
    return { consent_personalisation: true, ...(uid ? { uid } : {}), ...attrs, ...extra };
  }

  async token(customerId: string) {
    const attributes = await this.attributes(customerId);
    return { attributes, token: await this.tokens.signContext(attributes) };
  }
}
