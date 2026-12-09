import { createParamDecorator, type ExecutionContext, SetMetadata } from "@nestjs/common";
import type { BankRequest, SessionInfo } from "./request.js";

/** No gateway secret needed (only the health check). */
export const NO_GATEWAY = "noGateway";
export const NoGateway = () => SetMetadata(NO_GATEWAY, true);

/** The logged-in customer, set by AuthGuard. */
export const CurrentSession = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): SessionInfo => ctx.switchToHttp().getRequest<BankRequest>().session!,
);
