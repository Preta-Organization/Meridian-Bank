import { z } from "zod";
import { CITY_NAMES } from "../common/cities.js";

export const PERSONAS = [
  "student", "young_salaried", "family_home_buyer", "card_heavy", "hni", "senior_citizen",
  "nri", "small_business", "new_to_bank", "dormant", "churn_risk", "loan_seeker",
] as const;

const age = (dob: string) => {
  const d = new Date(dob), now = new Date();
  return now.getFullYear() - d.getFullYear() - (now < new Date(now.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0);
};

/** Demo rule: mobile numbers start with 0, which no real Indian mobile does. */
export const StartBody = z.object({
  mobile: z.string().regex(/^0[0-9]{9}$/, "Demo mobile numbers start with 0 and have 10 digits, e.g. 0987654321"),
  productSlug: z.string().regex(/^[a-z0-9-]+$/).max(60).optional(),
});

export const OtpBody = z.object({ otp: z.string().regex(/^[0-9]{6}$/, "OTP is 6 digits") });

export const DetailsBody = z.object({
  fullName: z.string().trim().min(2).max(80).regex(/^[A-Za-z][A-Za-z .'-]*$/, "Letters and spaces only"),
  email: z.string().trim().toLowerCase().regex(/^[a-z0-9._%+-]+@example\.com$/, "Demo emails must end with @example.com"),
  dateOfBirth: z.iso.date().refine((d) => age(d) >= 18 && age(d) <= 100, "You must be 18 or older"),
  gender: z.enum(["male", "female", "other", "undisclosed"]),
  maritalStatus: z.enum(["single", "married", "widowed", "divorced"]).optional(),
  occupation: z.enum([
    "salaried_private", "salaried_government", "self_employed_professional", "self_employed_business",
    "student", "homemaker", "retired", "agriculture", "other",
  ]),
  employerType: z.enum(["mnc", "indian_private", "government", "psu", "startup", "own_business"]).optional(),
  incomeBand: z.enum(["<3L", "3-5L", "5-10L", "10-25L", "25-50L", "50L-1Cr", "1Cr+"]),
  residentialStatus: z.enum(["resident", "nri", "pio_oci", "foreign_national"]).default("resident"),
  city: z.enum(CITY_NAMES),
  addressLine1: z.string().trim().min(3).max(120),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, "Pincode is 6 digits"),
  language: z.enum(["en", "hi"]).default("en"),
  /** Only for simulated visitors: which persona recipe they follow. People leave it out. */
  persona: z.enum(PERSONAS).optional(),
});
export type Details = z.infer<typeof DetailsBody>;
export { age };

/** No identity numbers are collected: the demo KYC result is made up on the server. */
export const KycBody = z.object({ method: z.enum(["video", "aadhaar_otp_limited"]) });

export const ConsentBody = z.object({
  personalisation: z.boolean(),
  marketing: z.boolean(),
  analytics: z.boolean(),
  partnerSharing: z.boolean(),
});

/** Up to ₹5 lakh of demo money, in paise. */
export const FundingBody = z.object({ amountPaise: z.number().int().min(0).max(50_000_000) });
