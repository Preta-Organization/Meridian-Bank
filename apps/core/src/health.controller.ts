import { Controller, Get } from "@nestjs/common";
import { Db } from "./db/db.service.js";
import { NoGateway } from "./gateway/decorators.js";

@Controller("health")
export class HealthController {
  constructor(private readonly db: Db) {}

  /** Open without the gateway secret so hosting can check it. Says nothing about customers. */
  @Get()
  @NoGateway()
  async health() {
    const db = await this.db.one<{ ok: number }>("select 1 as ok").then(() => "up", () => "down");
    return { status: db === "up" ? "ok" : "degraded", db };
  }
}
