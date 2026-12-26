import { describe, expect, it } from "vitest";
import {
  assertRole,
  ForbiddenError,
  hasRole,
  isPlatformOwner,
  normalizeRole,
} from "./authorization";

describe("identity authorization policy", () => {
  it("defaults missing or unknown roles to least privilege", () => {
    expect(normalizeRole(undefined)).toBe("student");
    expect(normalizeRole(null)).toBe("student");
    expect(normalizeRole("")).toBe("student");
    expect(normalizeRole("superuser")).toBe("student");
  });

  it("never elevates via casing, whitespace or substring variants", () => {
    const variants = [
      "Platform_Owner",
      "PLATFORM_OWNER",
      "platform_owner ",
      " platform_owner",
      "admin",
      "platform-owner",
    ];
    for (const variant of variants) {
      expect(isPlatformOwner(variant), variant).toBe(false);
    }
  });

  it("recognises only the exact Platform Owner role", () => {
    expect(isPlatformOwner("platform_owner")).toBe(true);
    expect(isPlatformOwner("student")).toBe(false);
    expect(isPlatformOwner(undefined)).toBe(false);
  });

  it("matches exact roles without an implicit hierarchy", () => {
    expect(hasRole("moderator", ["platform_owner", "moderator"])).toBe(true);
    expect(hasRole("student", "moderator")).toBe(false);
    expect(hasRole("school_owner", "platform_owner")).toBe(false);
  });

  it("throws ForbiddenError when the required role is absent", () => {
    expect(() => assertRole("student", "platform_owner")).toThrow(ForbiddenError);
    expect(() => assertRole(undefined, "moderator")).toThrow(ForbiddenError);
    expect(() => assertRole("platform_owner", "platform_owner")).not.toThrow();
  });
});
