import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import pg from "pg";
import { Config } from "../config.js";

// bigint (paise) as number: safe up to ₹90 lakh crore. numeric (rates) as number.
pg.types.setTypeParser(20, (v) => Number(v));
pg.types.setTypeParser(1700, (v) => Number(v));
// date as plain "YYYY-MM-DD": turning it into a JS Date shifts it by the server's time zone.
pg.types.setTypeParser(1082, (v) => v);

export type Tx = pg.PoolClient;

@Injectable()
export class Db implements OnModuleDestroy {
  private readonly pool: pg.Pool;

  constructor(config: Config) {
    // Small pool: Supabase free plan has few connections, and serverless instances are many.
    this.pool = new pg.Pool({ connectionString: config.databaseUrl, max: config.poolMax, idleTimeoutMillis: 10_000 });
  }

  async many<T>(sql: string, params: unknown[] = [], client?: Tx): Promise<T[]> {
    const res = await (client ?? this.pool).query(sql, params);
    return res.rows as T[];
  }

  async one<T>(sql: string, params: unknown[] = [], client?: Tx): Promise<T | undefined> {
    return (await this.many<T>(sql, params, client))[0];
  }

  /** Runs fn in one database transaction: everything is saved, or nothing is. */
  async tx<T>(fn: (client: Tx) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("begin");
      const result = await fn(client);
      await client.query("commit");
      return result;
    } catch (err) {
      await client.query("rollback").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
