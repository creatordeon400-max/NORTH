import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { inArray } from "drizzle-orm";
import { auditLogs } from "@/modules/governance/server/schema";
import { user } from "./schema";

/**
 * Removes only the rows the bootstrap integration tests created: the users
 * in `createdUserIds` (their account/session rows cascade via the
 * `account`/`session` foreign keys) and the audit rows whose entity is one
 * of those users (the bootstrap audit record stores `entityId = userId`).
 */
export async function cleanupCreatedBootstrapRows(
  db: NodePgDatabase,
  createdUserIds: string[],
): Promise<void> {
  if (createdUserIds.length === 0) {
    return;
  }
  await db.delete(user).where(inArray(user.id, createdUserIds));
  await db.delete(auditLogs).where(
    inArray(auditLogs.entityId, createdUserIds),
  );
}
