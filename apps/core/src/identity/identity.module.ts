import { Module } from "@nestjs/common";
import { ContextModule } from "../context/context.module.js";
import { IdentityController } from "./identity.controller.js";
import { IdentityService } from "./identity.service.js";
import { OtpService } from "./otp.service.js";

@Module({
  imports: [ContextModule],
  controllers: [IdentityController],
  providers: [IdentityService, OtpService],
  exports: [OtpService],
})
export class IdentityModule {}
