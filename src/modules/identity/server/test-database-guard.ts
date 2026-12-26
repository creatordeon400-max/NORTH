export type ParsedDatabaseUrl = {
  username: string;
  password: string;
  host: string;
  port: string;
  database: string;
};

export function parseDatabaseUrl(url: string): ParsedDatabaseUrl | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  return {
    username: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    host: parsed.hostname,
    port: parsed.port || "5432",
    database: decodeURIComponent(parsed.pathname.replace(/^\//, "")),
  };
}

function sameDatabase(
  a: ParsedDatabaseUrl,
  b: ParsedDatabaseUrl,
): boolean {
  return (
    a.username === b.username &&
    a.password === b.password &&
    a.host === b.host &&
    a.port === b.port &&
    a.database === b.database
  );
}

export function assertTestDatabaseUrl(
  testDatabaseUrl: string | undefined,
  devDatabaseUrl: string | undefined,
): void {
  if (!testDatabaseUrl) {
    return;
  }
  const test = parseDatabaseUrl(testDatabaseUrl);
  if (!test) {
    throw new Error(
      "TEST_DATABASE_URL must be a valid PostgreSQL connection string",
    );
  }
  if (devDatabaseUrl) {
    const dev = parseDatabaseUrl(devDatabaseUrl);
    if (dev && sameDatabase(test, dev)) {
      throw new Error(
        "TEST_DATABASE_URL must not point at the development database (DATABASE_URL)",
      );
    }
  }
}
