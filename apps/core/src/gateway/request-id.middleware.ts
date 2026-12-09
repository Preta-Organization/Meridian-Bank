import { Injectable, type NestMiddleware } from "@nestjs/common";
import type { NextFunction, Response } from "express";
import { randomUUID } from "node:crypto";
import type { BankRequest } from "./request.js";

/** Every request gets an ID, returned in x-request-id and written to the audit log. */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: BankRequest, res: Response, next: NextFunction) {
    const incoming = req.header("x-request-id");
    req.requestId = incoming && /^[\w-]{8,64}$/.test(incoming) ? incoming : randomUUID();
    res.setHeader("x-request-id", req.requestId);
    next();
  }
}
