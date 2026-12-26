import { describe, expect, it } from "vitest";
import { assertTestDatabaseUrl, parseDatabaseUrl } from "./test-database-guard";

const DEV_DATABASE_URL = "postgresql://north_app:secret@localhost:5432/north_dev";

describe("parseDatabaseUrl", () => {
  it("parses username, password, host, port and database", () => {
    expect(parseDatabaseUrl(DEV_DATABASE_URL)).toEqual({
      username: "north_app",
      password: "secret",
      host: "localhost",
      port: "5432",
      database: "north_dev",
    });
  });

  it("returns null for a string that is not a URL", () => {
    expect(parseDatabaseUrl("not a url")).toBeNull();
  });
});

describe("assertTestDatabaseUrl", () => {
  it("allows an unset test database URL", () => {
    expect(() => assertTestDatabaseUrl(undefined, DEV_DATABASE_URL)).not.toThrow();
  });

  it("allows a test database URL that differs from the development database", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgresql://north_app:secret@localhost:5432/north_test",
        DEV_DATABASE_URL,
      ),
    ).not.toThrow();
  });

  it("refuses a TEST_DATABASE_URL identical to DATABASE_URL", () => {
    expect(() => assertTestDatabaseUrl(DEV_DATABASE_URL, DEV_DATABASE_URL)).toThrow(
      /development database/,
    );
  });

  it("refuses an alternate representation of the development database", () => {
    expect(() =>
      assertTestDatabaseUrl(
        "postgres://north_app:secret@localhost:5432/north_dev",
        DEV_DATABASE_URL,
      ),
    ).toThrow(/development database/);
  });

  it("refuses an unparseable TEST_DATABASE_URL", () => {
    expect(() => assertTestDatabaseUrl("not a url", DEV_DATABASE_URL)).toThrow(
      /valid PostgreSQL connection string/,
    );
  });
});
