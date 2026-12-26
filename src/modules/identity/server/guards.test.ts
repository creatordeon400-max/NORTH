import { beforeEach, describe, expect, it, vi } from "vitest";
import { requirePlatformOwner, requireRole, requireSession } from "./guards";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  redirect: vi.fn(),
  forbidden: vi.fn(),
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect, forbidden: mocks.forbidden }));
vi.mock("./auth", () => ({ auth: { api: { getSession: mocks.getSession } } }));

const studentSession = { user: { id: "user-1", role: "student" }, session: { id: "session-1" } };
const ownerSession = {
  user: { id: "user-owner", role: "platform_owner" },
  session: { id: "session-owner" },
};

beforeEach(() => {
  mocks.getSession.mockReset();
  mocks.redirect.mockReset().mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
  mocks.forbidden.mockReset().mockImplementation(() => {
    throw new Error("NEXT_FORBIDDEN");
  });
});

describe("identity route guards", () => {
  it("redirects unauthenticated visitors to /sign-in", async () => {
    mocks.getSession.mockResolvedValue(null);
    await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith("/sign-in");
    expect(mocks.forbidden).not.toHaveBeenCalled();
  });

  it("returns the session for authenticated users", async () => {
    mocks.getSession.mockResolvedValue(studentSession);
    await expect(requireSession()).resolves.toBe(studentSession);
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("uses the 403 path when the role is insufficient", async () => {
    mocks.getSession.mockResolvedValue(studentSession);
    await expect(requireRole("platform_owner")).rejects.toThrow("NEXT_FORBIDDEN");
    expect(mocks.forbidden).toHaveBeenCalledTimes(1);
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("does not upgrade unknown roles", async () => {
    mocks.getSession.mockResolvedValue({ user: { id: "u2", role: "admin" }, session: { id: "s2" } });
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_FORBIDDEN");
    expect(mocks.forbidden).toHaveBeenCalledTimes(1);
  });

  it("allows only the exact platform_owner role", async () => {
    mocks.getSession.mockResolvedValue(ownerSession);
    await expect(requirePlatformOwner()).resolves.toBe(ownerSession);
    expect(mocks.forbidden).not.toHaveBeenCalled();
  });

  it("redirects before checking roles when there is no session", async () => {
    mocks.getSession.mockResolvedValue(null);
    await expect(requireRole("moderator")).rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith("/sign-in");
    expect(mocks.forbidden).not.toHaveBeenCalled();
  });
});
