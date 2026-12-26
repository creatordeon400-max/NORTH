import { describe, expect, it } from "vitest";
import { cleanupCreatedBootstrapRows } from "./test-database-cleanup";
import { user } from "./schema";
import { auditLogs } from "@/modules/governance/server/schema";

function createFakeCleanupDb() {
  const calls: { table: unknown; hasWhere: boolean }[] = [];
  const fakeDb = {
    delete: (table: unknown) => ({
      where: async () => {
        calls.push({ table, hasWhere: true });
      },
    }),
  };
  return { fakeDb, calls };
}

describe("cleanupCreatedBootstrapRows", () => {
  it("deletes only the created user rows and the matching audit rows", async () => {
    const { fakeDb, calls } = createFakeCleanupDb();
    await cleanupCreatedBootstrapRows(fakeDb as never, ["id-1", "id-2"]);
    expect(calls).toEqual([
      { table: user, hasWhere: true },
      { table: auditLogs, hasWhere: true },
    ]);
  });

  it("does nothing when there are no created ids", async () => {
    const { fakeDb, calls } = createFakeCleanupDb();
    await cleanupCreatedBootstrapRows(fakeDb as never, []);
    expect(calls).toEqual([]);
  });
});
