import { type MiddlewareConsumer, Module, type NestModule } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { BankingModule } from "./banking/banking.module.js";
import { ContextModule } from "./context/context.module.js";
import { DbModule } from "./db/db.module.js";
import { GatewayGuard } from "./gateway/gateway.guard.js";
import { GatewayModule } from "./gateway/gateway.module.js";
import { RequestIdMiddleware } from "./gateway/request-id.middleware.js";
import { HealthController } from "./health.controller.js";
import { IdentityModule } from "./identity/identity.module.js";
import { TokensModule } from "./identity/tokens.module.js";
import { OffersModule } from "./offers/offers.module.js";
import { OnboardingModule } from "./onboarding/onboarding.module.js";

@Module({
  imports: [
    // 120 requests a minute per visitor; bots for the visitor simulation stay well under it.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DbModule, GatewayModule, TokensModule, ContextModule, IdentityModule, OnboardingModule, BankingModule, OffersModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: GatewayGuard },   // first: refuse anything not from a channel
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("*path");
  }
}
