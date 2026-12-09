import type { Request } from "express";

export type SessionInfo = { customerId: string; sessionId: string };

/** Express request with what the gateway adds. */
export type BankRequest = Request & { requestId: string; session?: SessionInfo };
