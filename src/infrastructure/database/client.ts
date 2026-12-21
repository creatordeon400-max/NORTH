import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

const poolKey = Symbol("north-postgres-pool");

function getPool(): Pool {
  let pool = (globalThis as unknown as Record<symbol, Pool>)[poolKey] as Pool | undefined;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    (globalThis as unknown as Record<symbol, Pool>)[poolKey] = pool;
  }
  return pool;
}

export const db = drizzle(getPool());
