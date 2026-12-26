import { existsSync } from "node:fs";

// Load local environment for database-backed tests when available; never print values.
const loadEnvFile = (process as typeof process & { loadEnvFile?: (path: string) => void })
  .loadEnvFile;
if (loadEnvFile && existsSync(".env.local")) {
  loadEnvFile(".env.local");
}

// Better Auth needs a secret at initialization; tests never mint real sessions.
process.env.BETTER_AUTH_SECRET ??= crypto.randomUUID();
