import { Body, Controller, DefaultValuePipe, Get, HttpCode, Param, ParseIntPipe, Post, Query, UseGuards } from "@nestjs/common";
import { z } from "zod";
import { ZodPipe } from "../common/zod.pipe.js";
import { AuthGuard } from "../gateway/auth.guard.js";
import { CurrentSession } from "../gateway/decorators.js";
import type { SessionInfo } from "../gateway/request.js";
import { OffersService } from "./offers.service.js";

const ResponseBody = z.object({
  response: z.enum(["clicked", "dismissed", "applied"]),
  channel: z.enum(["netbanking", "website", "app"]).default("netbanking"),
});
const slug = z.string().regex(/^[a-z0-9-]{1,80}$/);

@Controller("offers")
@UseGuards(AuthGuard)
export class OffersController {
  constructor(private readonly offers: OffersService) {}

  /** The customer's offers, best first. `excluded` says why the rest were left out. */
  @Get()
  async list(@CurrentSession() s: SessionInfo, @Query("limit", new DefaultValuePipe(3), ParseIntPipe) limit: number) {
    return this.offers.decide(s.customerId, Math.min(Math.max(limit, 1), 20));
  }

  /** Clicked, dismissed (hidden for 30 days) or applied. */
  @Post(":slug/response")
  @HttpCode(204)
  async respond(@CurrentSession() s: SessionInfo, @Param("slug", new ZodPipe(slug)) offer: string, @Body(new ZodPipe(ResponseBody)) body: z.infer<typeof ResponseBody>) {
    await this.offers.respond(s.customerId, offer, body.response, body.channel);
  }
}
