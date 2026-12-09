import { Module } from "@nestjs/common";
import { CatalogueService } from "./catalogue.service.js";
import { OffersController } from "./offers.controller.js";
import { OffersService } from "./offers.service.js";

@Module({ controllers: [OffersController], providers: [CatalogueService, OffersService] })
export class OffersModule {}
