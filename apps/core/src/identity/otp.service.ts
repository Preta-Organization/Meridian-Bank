import { HttpException, HttpStatus, Injectable, UnauthorizedException } from "@nestjs/common";
import { DEMO_OTP } from "../config.js";
import { Db } from "../db/db.service.js";

export type OtpPurpose = "login" | "transfer" | "add_beneficiary";

/** One-time passwords. In the demo the code is always 123456, and nothing is sent anywhere. */
@Injectable()
export class OtpService {
  constructor(private readonly db: Db) {}

  async create(customerId: string, purpose: OtpPurpose) {
    const row = await this.db.one<{ challenge_id: string; expires_at: Date }>(
      `insert into identity.otp_challenges (customer_id, purpose, expires_at)
       values ($1, $2, now() + interval '5 minutes') returning challenge_id, expires_at`,
      [customerId, purpose],
    );
    return { challengeId: row!.challenge_id, expiresAt: row!.expires_at, otpHint: `Demo OTP: ${DEMO_OTP}` };
  }

  /**
   * Checks and uses up a challenge. Runs on its own (not inside the caller's transaction) so a wrong
   * attempt is counted even though the request then fails. Three wrong codes and the challenge is spent.
   */
  async verify(customerId: string, challengeId: string, otp: string, purpose: OtpPurpose) {
    const match = `challenge_id = $1 and customer_id = $2 and purpose = $3 and consumed_at is null and expires_at > now()`;
    if (otp === DEMO_OTP) {
      const used = await this.db.one(
        `update identity.otp_challenges set consumed_at = now() where ${match} returning 1`,
        [challengeId, customerId, purpose],
      );
      if (!used) throw new UnauthorizedException("This OTP has expired. Please ask for a new one.");
      return;
    }
    const row = await this.db.one<{ attempts: number }>(
      `update identity.otp_challenges
         set attempts = attempts + 1, consumed_at = case when attempts + 1 >= 3 then now() end
       where ${match} returning attempts`,
      [challengeId, customerId, purpose],
    );
    if (!row) throw new UnauthorizedException("This OTP has expired. Please ask for a new one.");
    throw new HttpException(
      {
        statusCode: 401, error: "Unauthorized",
        message: row.attempts >= 3 ? "Too many wrong OTPs. Please start again." : "Wrong OTP.",
        attemptsLeft: Math.max(0, 3 - row.attempts),
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}
