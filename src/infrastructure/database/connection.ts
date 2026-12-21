import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required for application runtime database connection");
}

export const pool = new Pool({
  connectionString: databaseUrl,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error", err);
});

export async function query(text: string, params?: unknown[]): Promise<unknown> {
  const result = await pool.query(text, params);
  return result.rows;
}

export async function closePool(): Promise<void> {
  await pool.end();
}
