import { createHash, randomBytes, randomInt } from "node:crypto";

export const digits = (n: number) => Array.from({ length: n }, () => randomInt(10)).join("");
export const letter = () => String.fromCharCode(65 + randomInt(26));

export const newCustomerId = () => `MD${digits(7)}`;
export const newAccountNo = () => `DEMO-${digits(10)}`;
export const newApplicationRef = () => `DEMO-APP-${digits(8)}`;
export const newTxnRef = () => `DEMO-TXN-${digits(12)}`;

/** Opaque token for cookies (refresh token). Only its hash is stored. */
export const newOpaqueToken = () => randomBytes(32).toString("base64url");
export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
