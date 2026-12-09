import { Injectable, Logger } from "@nestjs/common";
import { createHmac } from "node:crypto";
import { Config } from "../config.js";
import { Db, type Tx } from "../db/db.service.js";
import type { BankRequest } from "./request.js";

export type AuditEntry = {
  action: string;               // e.g. login.success, transfer.create
  outcome: "ok" | "denied" | "error";
  actor?: string;               // customer ID, or "anonymous"
  target?: string;
  detail?: Record<string, unknown>;   // never passwords, OTPs or tokens
};

@Injectable()
export class AuditService {
  private readonly log = new Logger("audit");

  constructor(private readonly db: Db, private readonly config: Config) {}

  /** IPs are stored only as a keyed hash: enough to spot repeats, not to identify anyone. */
  ipHash(req: BankRequest) {
    return createHmac("sha256", this.config.gatewaySecret).update(req.ip ?? "").digest("hex").slice(0, 32);
  }

  async write(req: BankRequest, entry: AuditEntry, client?: Tx) {
    try {
      await this.db.many(
        `insert into channel.audit_log (request_id, actor, action, target, outcome, ip_hash, detail)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [req.requestId, entry.actor ?? req.session?.customerId ?? "anonymous", entry.action, entry.target ?? null,
          entry.outcome, this.ipHash(req), entry.detail ?? {}],
        client,
      );
    } catch (err) {
      // An audit failure inside a transaction must fail the transaction; outside one, log it.
      if (client) throw err;
      this.log.error(`audit write failed for ${entry.action}: ${(err as Error).message}`);
    }
  }
}
