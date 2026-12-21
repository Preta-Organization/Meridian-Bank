import { Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { z } from "zod";
import { ZodPipe } from "../common/zod.pipe.js";
import { Config, cookieSettings, DEMO_PASSWORD } from "../config.js";
import { AuthGuard } from "../gateway/auth.guard.js";
import { CurrentSession } from "../gateway/decorators.js";
import type { BankRequest, SessionInfo } from "../gateway/request.js";
import { clearSessionCookies, COOKIE, setSessionCookies } from "./cookies.js";
import { IdentityService } from "./identity.service.js";
import { TokensService } from "./tokens.service.js";

const customerId = z.string().trim().toUpperCase().regex(/^MD[0-9]{7}$/, "Customer ID is MD followed by 7 digits");
const LoginBody = z.object({ customerId, password: z.string().min(1).max(100) });
const OtpBody = z.object({ customerId, challengeId: z.uuid(), otp: z.string().regex(/^[0-9]{6}$/, "OTP is 6 digits") });

@Controller("auth")
export class IdentityController {
  constructor(
    private readonly identity: IdentityService,
    private readonly tokens: TokensService,
    private readonly config: Config,
  ) {}

  /** What the login page may show. */
  @Get("demo")
  demo() {
    return { demoPassword: DEMO_PASSWORD, demoOtp: "123456", note: "Demo bank: every customer uses these." };
  }

  @Post("login")
  @HttpCode(200)
  login(@Req() req: BankRequest, @Body(new ZodPipe(LoginBody)) body: z.infer<typeof LoginBody>) {
    return this.identity.login(req, body.customerId, body.password);
  }

  @Post("otp")
  @HttpCode(200)
  async otp(@Req() req: BankRequest, @Body(new ZodPipe(OtpBody)) body: z.infer<typeof OtpBody>, @Res({ passthrough: true }) res: Response) {
    const issued = await this.identity.completeLogin(req, body.customerId, body.challengeId, body.otp);
    setSessionCookies(res, issued, cookieSettings(this.config));
    return { ok: true, customerId: body.customerId };
  }

  @Post("refresh")
  @HttpCode(200)
  async refresh(@Req() req: BankRequest, @Res({ passthrough: true }) res: Response) {
    const issued = await this.identity.refresh(req, req.cookies?.[COOKIE.refresh]);
    if (!issued) {
      clearSessionCookies(res, cookieSettings(this.config));
      throw new UnauthorizedException("For your safety we ended all sessions. Please log in again.");
    }
    setSessionCookies(res, issued, cookieSettings(this.config));
    return { ok: true };
  }

  @Post("logout")
  @HttpCode(200)
  async logout(@Req() req: BankRequest, @Res({ passthrough: true }) res: Response) {
    const at = req.cookies?.[COOKIE.access] as string | undefined;
    const claims = at ? await this.tokens.verifyAccess(at) : null;
    await this.identity.logout(req, claims?.sessionId, req.cookies?.[COOKIE.refresh]);
    clearSessionCookies(res, cookieSettings(this.config));
    return { ok: true };
  }

  @Get("session")
  @UseGuards(AuthGuard)
  session(@CurrentSession() s: SessionInfo) {
    return { customerId: s.customerId };
  }
}
