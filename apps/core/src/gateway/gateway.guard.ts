import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { timingSafeEqual } from "node:crypto";
import { Config } from "../config.js";
import { NO_GATEWAY } from "./decorators.js";
import type { BankRequest } from "./request.js";

/**
 * Core has no public address of its own: every request must come through a channel's proxy
 * (the website's /api route), which adds the gateway secret. A request without it is refused.
 */
@Injectable()
export class GatewayGuard implements CanActivate {
  private readonly secret: Buffer;

  constructor(config: Config, private readonly reflector: Reflector) {
    this.secret = Buffer.from(config.gatewaySecret);
  }

  canActivate(ctx: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride<boolean>(NO_GATEWAY, [ctx.getHandler(), ctx.getClass()])) return true;
    const given = Buffer.from(ctx.switchToHttp().getRequest<BankRequest>().header("x-meridian-gateway") ?? "");
    if (given.length !== this.secret.length || !timingSafeEqual(given, this.secret)) {
      throw new ForbiddenException("Requests must come through a Meridian channel.");
    }
    return true;
  }
}
