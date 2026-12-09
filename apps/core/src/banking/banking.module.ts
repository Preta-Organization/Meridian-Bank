import { Module } from "@nestjs/common";
import { ContextModule } from "../context/context.module.js";
import { IdentityModule } from "../identity/identity.module.js";
import { BankingController } from "./banking.controller.js";
import { BankingService } from "./banking.service.js";

@Module({ imports: [IdentityModule, ContextModule], controllers: [BankingController], providers: [BankingService] })
export class BankingModule {}
