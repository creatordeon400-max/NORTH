import { describe, expect, it } from "vitest";
import { resolveTrustedOrigins } from "./auth";

describe("resolveTrustedOrigins", () => {
  it("does not mangle origins containing the letter s", () => {
    const origins = resolveTrustedOrigins({
      NODE_ENV: "production",
      BETTER_AUTH_URL: "http://localhost:3000",
    } as NodeJS.ProcessEnv);
    expect(origins).toContain("http://localhost:3000");
  });

  it("parses comma and whitespace separated env lists", () => {
    const origins = resolveTrustedOrigins({
      NODE_ENV: "production",
      BETTER_AUTH_TRUSTED_ORIGINS: "https://app.example.com, https://www.example.com",
      BETTER_AUTH_URL: "https://app.example.com",
    } as NodeJS.ProcessEnv);
    expect(origins).toEqual(["https://app.example.com", "https://www.example.com"]);
  });

  it("adds loopback origins only outside production", () => {
    const dev = resolveTrustedOrigins({ NODE_ENV: "development" } as NodeJS.ProcessEnv);
    expect(dev).toContain("http://127.0.0.1:3000");
    expect(dev).toContain("http://north.localhost:3000");
    const prod = resolveTrustedOrigins({ NODE_ENV: "production" } as NodeJS.ProcessEnv);
    expect(prod).not.toContain("http://127.0.0.1:3000");
  });
});
