import { jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { user } from "../../identity/server/schema";

export const institutions = pgTable("institutions", {
  id: uuidId(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ownerUserId: text("owner_user_id")
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  createdAt: createdAt(),
});

export const institutionMemberships = pgTable(
  "institution_memberships",
  {
    id: uuidId(),
    institutionId: uuidRef("institution_id")
      .notNull()
      .references(() => institutions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** school_owner | staff | student */
    role: text("role").notNull().default("student"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("inst_members_inst_user_idx").on(t.institutionId, t.userId)],
);

/**
 * Global release authorization. Only the NORTH Platform Owner (user.role =
 * 'platform_owner') may approve; deployment tooling must verify the exact
 * git revision + artifact digest + environment before acting. Signing/key
 * infrastructure is a documented boundary, not silently built here.
 */
export const releaseAuthorizations = pgTable("release_authorizations", {
  id: uuidId(),
  actorUserId: text("actor_user_id")
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  gitRevision: text("git_revision").notNull(),
  artifactDigest: text("artifact_digest").notNull(),
  environment: text("environment").notNull(),
  /** pending | approved | rejected */
  status: text("status").default("pending").notNull(),
  note: text("note"),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuidId(),
  actorUserId: text("actor_user_id").references(() => user.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entityKind: text("entity_kind").notNull(),
  entityId: uuidRef("entity_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: createdAt(),
});
