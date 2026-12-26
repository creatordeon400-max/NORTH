import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createInterface } from "node:readline";
import { db } from "@/infrastructure/database/client";
import {
  assertBootstrapGate,
  assertPasswordPolicy,
  BOOTSTRAP_ACTION,
  BOOTSTRAP_PASSWORD_POLICY,
  FOUNDER_EMAIL,
  promptMaskedPassword,
  promptConfirmedPassword,
  verifyTerminalPrompt,
  runBootstrap,
  BootstrapRefusedError,
  SilentOutput,
} from "./bootstrap";

vi.mock("node:readline", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:readline")>();
  return {
    ...actual,
    createInterface: vi.fn(),
  };
});

const createInterfaceMock = vi.mocked(createInterface);

const dbMock = vi.hoisted(() => ({
  transaction: vi.fn(),
  select: vi.fn(),
  insert: vi.fn(),
  execute: vi.fn(),
  delete: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/infrastructure/database/client", () => ({ db: dbMock }));

const baseEnv = {
  NODE_ENV: "development",
  NORTH_BOOTSTRAP_ENABLED: "true",
  NORTH_BOOTSTRAP_EMAIL: FOUNDER_EMAIL,
};

describe("bootstrap gate", () => {
  it("accepts the gate when env is correct", () => {
    expect(() => assertBootstrapGate(baseEnv)).not.toThrow();
  });

  it("refuses when NODE_ENV is production", () => {
    expect(() => assertBootstrapGate({ ...baseEnv, NODE_ENV: "production" })).toThrow(
      BootstrapRefusedError,
    );
  });

  it("refuses when the opt-in flag is missing", () => {
    expect(() => assertBootstrapGate({ ...baseEnv, NORTH_BOOTSTRAP_ENABLED: undefined })).toThrow(
      BootstrapRefusedError,
    );
  });

  it("refuses when the configured email does not match the founder email", () => {
    expect(() =>
      assertBootstrapGate({ ...baseEnv, NORTH_BOOTSTRAP_EMAIL: "someone@example.com" }),
    ).toThrow(BootstrapRefusedError);
  });
});

describe("bootstrap password policy", () => {
  it("accepts a password within the policy", () => {
    expect(() => assertPasswordPolicy("correct-horse-battery")).not.toThrow();
  });

  it("rejects a password shorter than the minimum", () => {
    expect(() => assertPasswordPolicy("short")).toThrow(BootstrapRefusedError);
  });

  it("rejects a password longer than the maximum", () => {
    expect(() => assertPasswordPolicy("a".repeat(BOOTSTRAP_PASSWORD_POLICY.maxPasswordLength + 1))).toThrow(
      BootstrapRefusedError,
    );
  });
});

describe("promptMaskedPassword", () => {
  it("requires an interactive TTY", async () => {
    await expect(promptMaskedPassword("pw:")).rejects.toThrow(BootstrapRefusedError);
  });
});

const stdinTTY = process.stdin.isTTY;
const stdoutTTY = process.stdout.isTTY;

function setFakeTTY(): void {
  (process.stdin as { isTTY?: boolean }).isTTY = true;
  (process.stdout as { isTTY?: boolean }).isTTY = true;
}

function restoreTTY(): void {
  (process.stdin as { isTTY?: boolean }).isTTY = stdinTTY;
  (process.stdout as { isTTY?: boolean }).isTTY = stdoutTTY;
}

type FakeReadline = EventEmitter & {
  questionCallback: ((answer: string) => void) | null;
  closeCalls: number;
  answer: (value: string) => void;
};

function createFakeReadline(): FakeReadline {
  const instance = new EventEmitter() as EventEmitter & FakeReadline;
  let questionCallback: ((answer: string) => void) | null = null;
  let closeCalls = 0;
  instance.questionCallback = null;
  instance.closeCalls = 0;
  instance.answer = (value: string) => {
    questionCallback?.(value);
  };
  const rl = instance as EventEmitter & FakeReadline & {
    question: (query: string, cb: (answer: string) => void) => void;
    close: () => void;
  };
  rl.question = (_query: string, cb: (answer: string) => void) => {
    questionCallback = cb;
    instance.questionCallback = cb;
  };
  rl.close = () => {
    closeCalls += 1;
    instance.closeCalls = closeCalls;
    instance.emit("close");
  };
  return instance;
}

describe("promptMaskedPassword masking configuration", () => {
  beforeEach(() => {
    setFakeTTY();
    createInterfaceMock.mockReset();
  });
  afterEach(() => restoreTTY());

  it("creates the readline interface with terminal mode and a silent output, and writes the prompt to stdout", async () => {
    const writeSpy = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    try {
      const fake = createFakeReadline();
      createInterfaceMock.mockImplementation(() => fake as never);
      const promise = promptMaskedPassword("Enter password: ");
      expect(writeSpy).toHaveBeenCalledWith("Enter password: ");
      expect(createInterfaceMock).toHaveBeenCalledWith(
        expect.objectContaining({
          terminal: true,
          input: process.stdin,
          output: expect.any(SilentOutput),
        }),
      );
      fake.answer("correct-horse-battery");
      await expect(promise).resolves.toBe("correct-horse-battery");
    } finally {
      writeSpy.mockRestore();
    }
  });

  it("resolves with the entered password and closes the interface afterwards", async () => {
    const fake = createFakeReadline();
    createInterfaceMock.mockImplementation(() => fake as never);
    const promise = promptMaskedPassword("pw: ");
    fake.answer("correct-horse-battery");
    await expect(promise).resolves.toBe("correct-horse-battery");
    expect(fake.closeCalls).toBe(1);
  });

  it("rejects when the interface closes before an answer (EOF/Ctrl-D)", async () => {
    const fake = createFakeReadline();
    createInterfaceMock.mockImplementation(() => fake as never);
    const promise = promptMaskedPassword("pw: ");
    fake.emit("close");
    await expect(promise).rejects.toThrow(/Password entry cancelled/);
  });

  it("rejects on SIGINT (Ctrl-C) and closes the interface to restore raw mode", async () => {
    const fake = createFakeReadline();
    createInterfaceMock.mockImplementation(() => fake as never);
    const promise = promptMaskedPassword("pw: ");
    fake.emit("SIGINT");
    await expect(promise).rejects.toThrow(/Password entry cancelled/);
    expect(fake.closeCalls).toBe(1);
  });

  it("rejects when createInterface throws", async () => {
    createInterfaceMock.mockImplementation(() => {
      throw new Error("boom");
    });
    await expect(promptMaskedPassword("pw: ")).rejects.toThrow(
      "Password entry is unavailable",
    );
  });
});

describe("promptConfirmedPassword", () => {
  beforeEach(() => {
    setFakeTTY();
    createInterfaceMock.mockReset();
  });
  afterEach(() => restoreTTY());

  it("returns the password when both entries match", async () => {
    const fake1 = createFakeReadline();
    const fake2 = createFakeReadline();
    createInterfaceMock.mockImplementationOnce(() => fake1 as never);
    createInterfaceMock.mockImplementation(() => fake2 as never);
    const pending = promptConfirmedPassword();
    await vi.waitFor(() => {
      expect(fake1.questionCallback).not.toBeNull();
    });
    fake1.answer("correct-horse-battery");
    await vi.waitFor(() => {
      expect(fake2.questionCallback).not.toBeNull();
    });
    fake2.answer("correct-horse-battery");
    await expect(pending).resolves.toBe("correct-horse-battery");
  });

  it("rejects when the two entries differ", async () => {
    const fake1 = createFakeReadline();
    const fake2 = createFakeReadline();
    createInterfaceMock.mockImplementationOnce(() => fake1 as never);
    createInterfaceMock.mockImplementation(() => fake2 as never);
    const pending = promptConfirmedPassword();
    await vi.waitFor(() => {
      expect(fake1.questionCallback).not.toBeNull();
    });
    fake1.answer("correct-horse-battery");
    await vi.waitFor(() => {
      expect(fake2.questionCallback).not.toBeNull();
    });
    fake2.answer("different-password");
    await expect(pending).rejects.toThrow("Passwords do not match");
  });
});

describe("verifyTerminalPrompt", () => {
  beforeEach(() => {
    setFakeTTY();
    createInterfaceMock.mockReset();
  });
  afterEach(() => restoreTTY());

  it("refuses when the bootstrap gate is not satisfied", async () => {
    await expect(
      verifyTerminalPrompt({ ...baseEnv, NORTH_BOOTSTRAP_ENABLED: undefined }),
    ).rejects.toThrow(/NORTH_BOOTSTRAP_ENABLED must be "true"/);
  });

  it("reports success when the two entries match, and never prints the password", async () => {
    const fake1 = createFakeReadline();
    const fake2 = createFakeReadline();
    createInterfaceMock.mockImplementationOnce(() => fake1 as never);
    createInterfaceMock.mockImplementation(() => fake2 as never);
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    try {
      const pending = verifyTerminalPrompt(baseEnv);
      await vi.waitFor(() => {
        expect(fake1.questionCallback).not.toBeNull();
      });
      fake1.answer("temp-password-1");
      await vi.waitFor(() => {
        expect(fake2.questionCallback).not.toBeNull();
      });
      fake2.answer("temp-password-1");
      await expect(pending).resolves.toBeUndefined();
      expect(logSpy).toHaveBeenCalledWith("Password entries match");
      const output = [
        ...logSpy.mock.calls.map((call) => call.join(" ")),
        ...stdoutSpy.mock.calls.map((call) => String(call[0])),
      ].join("\n");
      expect(output).not.toContain("temp-password-1");
    } finally {
      logSpy.mockRestore();
      stdoutSpy.mockRestore();
    }
  });

  it("rejects when the two entries differ", async () => {
    const fake1 = createFakeReadline();
    const fake2 = createFakeReadline();
    createInterfaceMock.mockImplementationOnce(() => fake1 as never);
    createInterfaceMock.mockImplementation(() => fake2 as never);
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      const pending = verifyTerminalPrompt(baseEnv);
      await vi.waitFor(() => {
        expect(fake1.questionCallback).not.toBeNull();
      });
      fake1.answer("temp-password-1");
      await vi.waitFor(() => {
        expect(fake2.questionCallback).not.toBeNull();
      });
      fake2.answer("different-password-2");
      await expect(pending).rejects.toThrow(/Passwords do not match/);
      expect(logSpy).not.toHaveBeenCalledWith("Password entries match");
    } finally {
      logSpy.mockRestore();
    }
  });

  it("rejects safely when the interface closes before an answer (EOF/Ctrl-D)", async () => {
    const fake = createFakeReadline();
    createInterfaceMock.mockImplementation(() => fake as never);
    const pending = verifyTerminalPrompt(baseEnv);
    fake.emit("close");
    await expect(pending).rejects.toThrow(/Password entry cancelled/);
  });

  it("rejects safely on SIGINT (Ctrl+C) and closes the interface", async () => {
    const fake = createFakeReadline();
    createInterfaceMock.mockImplementation(() => fake as never);
    const pending = verifyTerminalPrompt(baseEnv);
    fake.emit("SIGINT");
    await expect(pending).rejects.toThrow(/Password entry cancelled/);
    expect(fake.closeCalls).toBe(1);
  });

  it("never calls the database", async () => {
    expect(db).toBe(dbMock);
    const fake1 = createFakeReadline();
    const fake2 = createFakeReadline();
    createInterfaceMock.mockImplementationOnce(() => fake1 as never);
    createInterfaceMock.mockImplementation(() => fake2 as never);
    const pending = verifyTerminalPrompt(baseEnv);
    await vi.waitFor(() => {
      expect(fake1.questionCallback).not.toBeNull();
    });
    fake1.answer("temp-password-1");
    await vi.waitFor(() => {
      expect(fake2.questionCallback).not.toBeNull();
    });
    fake2.answer("temp-password-1");
    await expect(pending).resolves.toBeUndefined();
    expect(dbMock.transaction).not.toHaveBeenCalled();
    expect(dbMock.select).not.toHaveBeenCalled();
    expect(dbMock.insert).not.toHaveBeenCalled();
    expect(dbMock.execute).not.toHaveBeenCalled();
  });
});

type InsertRecord = { table: string; values: Record<string, unknown> };

function createFakeDb(selectResults: unknown[][]) {
  const inserted: InsertRecord[] = [];
  let index = 0;
  const tx = {
    execute: async () => ({}),
    select: () => ({
      from: () => ({
        where: async () => selectResults[index++] ?? [],
      }),
    }),
    insert: (table: unknown) => ({
      values: async (values: Record<string, unknown>) => {
        inserted.push({ table: String(table), values });
      },
    }),
  };
  const db = {
    transaction: async (cb: (tx: unknown) => Promise<unknown>) => cb(tx),
  };
  return { db: db as never, inserted };
}

function createDeps(selectResults: unknown[][], hash = "fake-hash") {
  const { db, inserted } = createFakeDb(selectResults);
  return {
    deps: { db, hashPassword: async () => hash },
    inserted,
  };
}

describe("runBootstrap preconditions", () => {
  it("refuses when a Platform Owner already exists", async () => {
    const { deps } = createDeps([[{ id: "owner-1" }]]);
    await expect(
      runBootstrap(deps, "correct-horse-battery"),
    ).rejects.toThrow(/Bootstrap already completed/);
  });

  it("refuses when the founder email already exists", async () => {
    const { deps } = createDeps([[], [{ id: "founder-1" }]]);
    await expect(
      runBootstrap(deps, "correct-horse-battery"),
    ).rejects.toThrow(/Founder account already exists/);
  });

  it("refuses when the bootstrap is already recorded in audit_logs", async () => {
    const { deps } = createDeps([[], [], [{ id: "audit-1" }]]);
    await expect(
      runBootstrap(deps, "correct-horse-battery"),
    ).rejects.toThrow(/audit_logs/);
  });

  it("refuses a password below the policy", async () => {
    const { deps } = createDeps([[], [], []]);
    await expect(runBootstrap(deps, "short")).rejects.toThrow(BootstrapRefusedError);
  });
});

describe("runBootstrap success", () => {
  it("creates the founder with the platform_owner role, a credential account, and an audit record", async () => {
    const { deps, inserted } = createDeps([[], [], []]);
    const result = await runBootstrap(deps, "correct-horse-battery");
    expect(result.email).toBe(FOUNDER_EMAIL);
    expect(result.userId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(inserted).toHaveLength(3);

    const userInsert = inserted.find((r) => r.values.role === "platform_owner");
    expect(userInsert?.values.email).toBe(FOUNDER_EMAIL);
    expect(userInsert?.values.emailVerified).toBe(false);
    expect(userInsert?.values.role).toBe("platform_owner");

    const accountInsert = inserted.find((r) => r.values.providerId === "credential");
    expect(accountInsert?.values.accountId).toBe(result.userId);
    expect(accountInsert?.values.userId).toBe(result.userId);
    expect(accountInsert?.values.password).toBe("fake-hash");

    const auditInsert = inserted.find((r) => r.values.action === BOOTSTRAP_ACTION);
    expect(auditInsert?.values.entityKind).toBe("user");
    expect(auditInsert?.values.entityId).toBe(result.userId);
    expect(auditInsert?.values.actorUserId).toBeNull();
    expect(auditInsert?.values.metadata).toEqual({
      email: FOUNDER_EMAIL,
      method: "bootstrap",
    });
  });
});
