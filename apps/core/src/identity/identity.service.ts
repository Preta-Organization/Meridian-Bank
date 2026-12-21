import { HttpException, HttpStatus, Injectable, UnauthorizedException } from "@nestjs/common";
import { hash, verify } from "@node-rs/argon2";
import { randomUUID } from "node:crypto";
import { DEMO_PASSWORD } from "../config.js";
import { newOpaqueToken, sha256 } from "../common/ids.js";
import { ContextService } from "../context/context.service.js";
import { Db, type Tx } from "../db/db.service.js";
import { AuditService } from "../gateway/audit.service.js";
import type { BankRequest } from "../gateway/request.js";
import type { IssuedSession } from "./cookies.js";
import { OtpService } from "./otp.service.js";
import { TokensService } from "./tokens.service.js";

const MAX_WRONG_PASSWORDS = 3;
const LOCK_MINUTES = 30;
const SESSION_HOURS = 12;

/** Argon2id, OWASP's suggested minimum settings. */
export const hashPassword = (password: string) => hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });

@Injectable()
export class IdentityService {
  /** Compared against when the customer ID does not exist, so both cases take the same time. */
  private dummyHash: Promise<string> = hashPassword(DEMO_PASSWORD + "-not-a-customer");

  constructor(
    private readonly db: Db,
    private readonly otp: OtpService,
    private readonly tokens: TokensService,
    private readonly context: ContextService,
    private readonly audit: AuditService,
  ) {}

  /** Step 1: customer ID and password. On success an OTP challenge is created. */
  async login(req: BankRequest, customerId: string, password: string) {
    const row = await this.db.one<{ password_hash: string; locked_until: Date | null; locked: boolean }>(
      `select password_hash, locked_until, locked_until > now() as locked from identity.customer_auth where customer_id = $1`,
      [customerId],
    );
    const wrong = () => new UnauthorizedException("Customer ID or password is wrong.");

    if (!row) {
      await verify(await this.dummyHash, password).catch(() => false);
      await this.audit.write(req, { action: "login.password", outcome: "denied", actor: "anonymous", detail: { reason: "unknown_id" } });
      throw wrong();
    }
    if (row.locked) {
      await this.audit.write(req, { action: "login.password", outcome: "denied", actor: customerId, detail: { reason: "locked" } });
      throw this.lockedError(row.locked_until!);
    }
    if (!(await verify(row.password_hash, password).catch(() => false))) {
      const after = await this.db.one<{ failed_count: number; locked_until: Date | null }>(
        `update identity.customer_auth
           set failed_count = failed_count + 1,
               locked_until = case when failed_count + 1 >= $2 then now() + make_interval(mins => $3) end
         where customer_id = $1 returning failed_count, locked_until`,
        [customerId, MAX_WRONG_PASSWORDS, LOCK_MINUTES],
      );
      await this.audit.write(req, { action: "login.password", outcome: "denied", actor: customerId, detail: { reason: "wrong_password", failed: after!.failed_count } });
      if (after!.locked_until) throw this.lockedError(after!.locked_until);
      throw new HttpException(
        { statusCode: 401, error: "Unauthorized", message: "Customer ID or password is wrong.", attemptsLeft: MAX_WRONG_PASSWORDS - after!.failed_count },
        HttpStatus.UNAUTHORIZED,
      );
    }
    await this.db.many(`update identity.customer_auth set failed_count = 0, locked_until = null where customer_id = $1`, [customerId]);
    await this.audit.write(req, { action: "login.password", outcome: "ok", actor: customerId });
    return this.otp.create(customerId, "login");
  }

  /** Step 2: OTP. On success a session starts. */
  async completeLogin(req: BankRequest, customerId: string, challengeId: string, otp: string) {
    try {
      await this.otp.verify(customerId, challengeId, otp, "login");
    } catch (err) {
      await this.audit.write(req, { action: "login.otp", outcome: "denied", actor: customerId });
      throw err;
    }
    const issued = await this.db.tx(async (client) => {
      const s = await this.startSession(client, customerId, randomUUID(), req.header("user-agent"), this.audit.ipHash(req));
      await this.db.many(`update identity.customer_auth set last_login_at = now() where customer_id = $1`, [customerId], client);
      return s;
    });
    await this.audit.write(req, { action: "login.success", outcome: "ok", actor: customerId });
    return this.withContext(customerId, issued);
  }

  /**
   * Swaps a refresh token for a new one in the same family. A token that was already swapped or
   * revoked means it was copied: the whole family is revoked and the customer must log in again.
   */
  async refresh(req: BankRequest, refreshToken: string | undefined) {
    if (!refreshToken) throw new UnauthorizedException("Please log in.");
    const rotated = await this.db.tx(async (client) => {
      const s = await this.db.one<{ session_id: string; family_id: string; customer_id: string; rotated: boolean; revoked: boolean; expired: boolean; expires_at: Date }>(
        `select session_id, family_id, customer_id, expires_at, rotated_at is not null as rotated,
                revoked_at is not null as revoked, expires_at <= now() as expired
         from identity.sessions where refresh_hash = $1 for update`,
        [sha256(refreshToken)], client,
      );
      if (!s) throw new UnauthorizedException("Please log in.");
      if (s.rotated || s.revoked) {
        await this.db.many(`update identity.sessions set revoked_at = now() where family_id = $1 and revoked_at is null`, [s.family_id], client);
        await this.audit.write(req, { action: "session.reuse_detected", outcome: "denied", actor: s.customer_id, detail: { family: s.family_id } }, client);
        return null;
      }
      if (s.expired) throw new UnauthorizedException("Your session has ended. Please log in again.");
      await this.db.many(`update identity.sessions set rotated_at = now() where session_id = $1`, [s.session_id], client);
      const next = await this.startSession(client, s.customer_id, s.family_id, req.header("user-agent"), this.audit.ipHash(req), s.expires_at);
      return { customerId: s.customer_id, next };
    });
    return rotated ? this.withContext(rotated.customerId, rotated.next) : null;
  }

  async logout(req: BankRequest, sessionId?: string, refreshToken?: string) {
    const s = await this.db.one<{ family_id: string; customer_id: string }>(
      `select family_id, customer_id from identity.sessions where session_id = $1 or refresh_hash = $2`,
      [sessionId ?? null, refreshToken ? sha256(refreshToken) : null],
    );
    if (!s) return;
    await this.db.many(`update identity.sessions set revoked_at = now() where family_id = $1 and revoked_at is null`, [s.family_id]);
    await this.audit.write(req, { action: "logout", outcome: "ok", actor: s.customer_id });
  }

  /**
   * Signed outside the transaction on purpose: the context query takes its own connection, and on
   * Vercel the pool has one (PG_POOL_MAX=1), so running it inside a transaction waits forever.
   */
  private async withContext(customerId: string, s: Omit<IssuedSession, "context">): Promise<IssuedSession> {
    const { token: context } = await this.context.token(customerId);
    return { ...s, context };
  }

  private async startSession(client: Tx, customerId: string, familyId: string, userAgent?: string, ipHash?: string, expiresAt?: Date): Promise<Omit<IssuedSession, "context">> {
    const refresh = newOpaqueToken();
    const row = await this.db.one<{ session_id: string; expires_at: Date }>(
      `insert into identity.sessions (family_id, customer_id, refresh_hash, user_agent, ip_hash, expires_at)
       values ($1, $2, $3, $4, $5, coalesce($6, now() + make_interval(hours => $7))) returning session_id, expires_at`,
      [familyId, customerId, sha256(refresh), userAgent?.slice(0, 300) ?? null, ipHash ?? null, expiresAt ?? null, SESSION_HOURS],
      client,
    );
    const access = await this.tokens.signAccess({ customerId, sessionId: row!.session_id });
    return { access, refresh, refreshExpiresAt: row!.expires_at };
  }

  private lockedError(until: Date) {
    return new HttpException(
      { statusCode: 423, error: "Locked", message: "Your login is locked after 3 wrong passwords. Try again later.", lockedUntil: until },
      HttpStatus.LOCKED,
    );
  }
}
