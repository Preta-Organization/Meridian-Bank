import { type CanActivate, type ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import type { Response } from "express";
import type { BankRequest } from "./request.js";

const WINDOW_MS = 60_000;
const LIMIT = 120;

/**
 * 120 requests a minute per visitor (by IP); bots for the visitor simulation stay well under it.
 * Counts live in memory, so on Vercel each warm instance counts on its own: a speed bump, not a wall.
 * Own code instead of @nestjs/throttler, which loads NestJS with require() and crashes on Vercel.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, { start: number; count: number }>();

  canActivate(ctx: ExecutionContext): boolean {
    const http = ctx.switchToHttp();
    const req = http.getRequest<BankRequest>();
    const now = Date.now();
    const key = req.ip ?? "unknown";

    let entry = this.hits.get(key);
    if (!entry || now - entry.start >= WINDOW_MS) {
      entry = { start: now, count: 0 };
      this.hits.set(key, entry);
      if (this.hits.size > 10_000) this.sweep(now);
    }
    entry.count += 1;
    if (entry.count <= LIMIT) return true;

    const retryAfter = Math.ceil((entry.start + WINDOW_MS - now) / 1000);
    http.getResponse<Response>().setHeader("Retry-After", String(retryAfter));
    throw new HttpException({ statusCode: 429, message: "Too many requests. Please wait a minute." }, HttpStatus.TOO_MANY_REQUESTS);
  }

  private sweep(now: number) {
    for (const [k, v] of this.hits) if (now - v.start >= WINDOW_MS) this.hits.delete(k);
  }
}
