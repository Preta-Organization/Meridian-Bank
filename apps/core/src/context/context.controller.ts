import { Controller, Get, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { Config } from "../config.js";
import { AuthGuard } from "../gateway/auth.guard.js";
import { CurrentSession } from "../gateway/decorators.js";
import type { SessionInfo } from "../gateway/request.js";
import { COOKIE, CONTEXT_TTL_SECONDS } from "../identity/cookies.js";
import { TokensService } from "../identity/tokens.service.js";
import { ContextService } from "./context.service.js";

@Controller("context")
export class ContextController {
  constructor(private readonly context: ContextService, private readonly tokens: TokensService, private readonly config: Config) {}

  /** Fresh context token for the logged-in customer; also refreshes the meridian_ctx cookie. */
  @Get()
  @UseGuards(AuthGuard)
  async current(@CurrentSession() s: SessionInfo, @Res({ passthrough: true }) res: Response) {
    const { attributes, token } = await this.context.token(s.customerId);
    res.cookie(COOKIE.context, token, { secure: this.config.cookieSecure, sameSite: "lax", path: "/", maxAge: CONTEXT_TTL_SECONDS * 1000 });
    return { token, attributes, expiresInSeconds: CONTEXT_TTL_SECONDS };
  }

  /** Public key to check context tokens. Anyone may read it. */
  @Get("jwks.json")
  jwks() {
    return this.tokens.jwks();
  }
}
