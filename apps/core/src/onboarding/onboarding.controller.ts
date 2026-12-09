import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Req } from "@nestjs/common";
import type { z } from "zod";
import { ZodPipe } from "../common/zod.pipe.js";
import type { BankRequest } from "../gateway/request.js";
import { ConsentBody, DetailsBody, FundingBody, KycBody, OtpBody, StartBody } from "./onboarding.schemas.js";
import { OnboardingService } from "./onboarding.service.js";

/** Online account opening, step by step, like a real bank's "open a savings account" journey. */
@Controller("onboarding/applications")
export class OnboardingController {
  constructor(private readonly onboarding: OnboardingService) {}

  @Post()
  start(@Req() req: BankRequest, @Body(new ZodPipe(StartBody)) body: z.infer<typeof StartBody>) {
    return this.onboarding.start(req, body.mobile, body.productSlug);
  }

  @Get(":id")
  status(@Param("id", ParseUUIDPipe) id: string) {
    return this.onboarding.status(id);
  }

  @Post(":id/verify-mobile")
  @HttpCode(200)
  verify(@Req() req: BankRequest, @Param("id", ParseUUIDPipe) id: string, @Body(new ZodPipe(OtpBody)) body: z.infer<typeof OtpBody>) {
    return this.onboarding.verifyMobile(req, id, body.otp);
  }

  @Put(":id/details")
  details(@Param("id", ParseUUIDPipe) id: string, @Body(new ZodPipe(DetailsBody)) body: z.infer<typeof DetailsBody>) {
    return this.onboarding.saveDetails(id, body);
  }

  @Put(":id/kyc")
  kyc(@Param("id", ParseUUIDPipe) id: string, @Body(new ZodPipe(KycBody)) body: z.infer<typeof KycBody>) {
    return this.onboarding.saveKyc(id, body);
  }

  @Put(":id/consents")
  consents(@Param("id", ParseUUIDPipe) id: string, @Body(new ZodPipe(ConsentBody)) body: z.infer<typeof ConsentBody>) {
    return this.onboarding.saveConsents(id, body);
  }

  @Put(":id/funding")
  funding(@Param("id", ParseUUIDPipe) id: string, @Body(new ZodPipe(FundingBody)) body: z.infer<typeof FundingBody>) {
    return this.onboarding.saveFunding(id, body);
  }

  @Post(":id/submit")
  @HttpCode(201)
  submit(@Req() req: BankRequest, @Param("id", ParseUUIDPipe) id: string) {
    return this.onboarding.submit(req, id);
  }
}
