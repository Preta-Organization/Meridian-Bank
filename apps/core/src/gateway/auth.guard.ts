import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Db } from "../db/db.service.js";
import { COOKIE } from "../identity/cookies.js";
import { TokensService } from "../identity/tokens.service.js";
import type { BankRequest } from "./request.js";

/** Needs a valid access token cookie and a session that is not revoked. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly tokens: TokensService, private readonly db: Db) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<BankRequest>();
    const token = req.cookies?.[COOKIE.access] as string | undefined;
    if (!token) throw new UnauthorizedException("Please log in.");
    const claims = await this.tokens.verifyAccess(token);
    if (!claims) throw new UnauthorizedException("Your session has ended. Please log in again.");
    const live = await this.db.one(
      `select 1 from identity.sessions where session_id = $1 and revoked_at is null and expires_at > now()`,
      [claims.sessionId],
    );
    if (!live) throw new UnauthorizedException("Your session has ended. Please log in again.");
    req.session = claims;
    return true;
  }
}
