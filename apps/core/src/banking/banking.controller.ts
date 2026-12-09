import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { z } from "zod";
import { ZodPipe } from "../common/zod.pipe.js";
import { AuthGuard } from "../gateway/auth.guard.js";
import { CurrentSession } from "../gateway/decorators.js";
import type { BankRequest, SessionInfo } from "../gateway/request.js";
import { Config } from "../config.js";
import { ContextService } from "../context/context.service.js";
import { COOKIE, CONTEXT_TTL_SECONDS } from "../identity/cookies.js";
import { OtpService } from "../identity/otp.service.js";
import { BankingService } from "./banking.service.js";

const accountNo = z.string().regex(/^DEMO-[0-9]{10}$/, "Account numbers look like DEMO-0123456789");
const OtpRequest = z.object({ purpose: z.enum(["transfer", "add_beneficiary"]) });
const BeneficiaryBody = z.object({
  nickname: z.string().trim().min(2).max(40),
  accountNo,
  ifsc: z.string().regex(/^DEMO[0-9]{7}$/, "Demo IFSC codes look like DEMO0001000"),
  challengeId: z.uuid(),
  otp: z.string().regex(/^[0-9]{6}$/),
});
const ConsentBody = z.object({
  personalisation: z.boolean().optional(),
  marketing: z.boolean().optional(),
  analytics: z.boolean().optional(),
  partner_sharing: z.boolean().optional(),
}).refine((b) => Object.values(b).some((v) => v !== undefined), "Change at least one choice");
const TransferBody = z.object({
  fromAccount: accountNo,
  beneficiaryId: z.uuid(),
  amountPaise: z.number().int().min(100),
  remarks: z.string().trim().max(60).optional(),
  challengeId: z.uuid(),
  otp: z.string().regex(/^[0-9]{6}$/),
});

@Controller()
@UseGuards(AuthGuard)
export class BankingController {
  constructor(
    private readonly banking: BankingService,
    private readonly otp: OtpService,
    private readonly context: ContextService,
    private readonly config: Config,
  ) {}

  @Get("me")
  me(@CurrentSession() s: SessionInfo) {
    return this.banking.profile(s.customerId);
  }

  @Get("me/consents")
  consents(@CurrentSession() s: SessionInfo) {
    return this.banking.consents(s.customerId);
  }

  /** Changes consent and re-issues the context token at once, so personalisation follows the choice. */
  @Put("me/consents")
  async updateConsents(
    @Req() req: BankRequest,
    @CurrentSession() s: SessionInfo,
    @Body(new ZodPipe(ConsentBody)) body: z.infer<typeof ConsentBody>,
    @Res({ passthrough: true }) res: Response,
  ) {
    const consents = await this.banking.updateConsents(req, s.customerId, body);
    const { token } = await this.context.token(s.customerId);
    res.cookie(COOKIE.context, token, { secure: this.config.cookieSecure, sameSite: "lax", path: "/", maxAge: CONTEXT_TTL_SECONDS * 1000 });
    return consents;
  }

  @Get("accounts")
  accounts(@CurrentSession() s: SessionInfo) {
    return this.banking.accounts(s.customerId);
  }

  @Get("accounts/:accountNo/transactions")
  statement(
    @CurrentSession() s: SessionInfo,
    @Param("accountNo", new ZodPipe(accountNo)) no: string,
    @Query("before", new ParseIntPipe({ optional: true })) before?: number,
  ) {
    return this.banking.statement(s.customerId, no, before);
  }

  @Get("cards")
  cards(@CurrentSession() s: SessionInfo) {
    return this.banking.cards(s.customerId);
  }

  /** Asks for an OTP before a sensitive action. */
  @Post("otp")
  requestOtp(@CurrentSession() s: SessionInfo, @Body(new ZodPipe(OtpRequest)) body: z.infer<typeof OtpRequest>) {
    return this.otp.create(s.customerId, body.purpose);
  }

  @Get("beneficiaries")
  beneficiaries(@CurrentSession() s: SessionInfo) {
    return this.banking.beneficiaries(s.customerId);
  }

  @Post("beneficiaries")
  addBeneficiary(@Req() req: BankRequest, @CurrentSession() s: SessionInfo, @Body(new ZodPipe(BeneficiaryBody)) body: z.infer<typeof BeneficiaryBody>) {
    return this.banking.addBeneficiary(req, s.customerId, body);
  }

  @Post("transfers")
  transfer(@Req() req: BankRequest, @CurrentSession() s: SessionInfo, @Body(new ZodPipe(TransferBody)) body: z.infer<typeof TransferBody>) {
    return this.banking.transfer(req, s.customerId, body);
  }
}
