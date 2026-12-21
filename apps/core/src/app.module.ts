import { type MiddlewareConsumer, Module, type NestModule } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { BankingModule } from "./banking/banking.module.js";
import { ContextModule } from "./context/context.module.js";
import { DbModule } from "./db/db.module.js";
import { GatewayGuard } from "./gateway/gateway.guard.js";
import { GatewayModule } from "./gateway/gateway.module.js";
import { RateLimitGuard } from "./gateway/rate-limit.guard.js";
import { RequestIdMiddleware } from "./gateway/request-id.middleware.js";
import { HealthController } from "./health.controller.js";
import { IdentityModule } from "./identity/identity.module.js";
import { TokensModule } from "./identity/tokens.module.js";
import { OffersModule } from "./offers/offers.module.js";
import { OnboardingModule } from "./onboarding/onboarding.module.js";

@Module({
  imports: [
    DbModule, GatewayModule, TokensModule, ContextModule, IdentityModule, OnboardingModule, BankingModule, OffersModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: GatewayGuard },   // first: refuse anything not from a channel
    { provide: APP_GUARD, useClass: RateLimitGuard },   // then: 120 requests a minute per visitor
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("*path");
  }
}
