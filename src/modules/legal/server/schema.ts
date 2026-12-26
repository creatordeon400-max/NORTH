import { integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { user } from "../../identity/server/schema";

export const LEGAL_DOCUMENT_KEYS = ["terms", "learning", "privacy", "cookies"] as const;
export type LegalDocumentKey = (typeof LEGAL_DOCUMENT_KEYS)[number];
export type LegalDocumentStatus = "draft" | "published" | "superseded";

export const legalDocuments = pgTable("legal_documents", {
  id: uuidId(),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
});

export const legalDocumentVersions = pgTable(
  "legal_document_versions",
  {
    id: uuidId(),
    documentId: uuidRef("document_id")
      .notNull()
      .references(() => legalDocuments.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    bodyMd: text("body_md").notNull(),
    /** draft | published | superseded */
    status: text("status").default("draft").notNull(),
    effectiveAt: timestamp("effective_at", { withTimezone: true }),
    publishedBy: text("published_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("legal_versions_doc_version_idx").on(t.documentId, t.version)],
);

/** Append-only acceptance evidence. Rows are never updated or deleted by app code. */
export const legalAcceptances = pgTable("legal_acceptances", {
  id: uuidId(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  documentVersionId: uuidRef("document_version_id")
    .notNull()
    .references(() => legalDocumentVersions.id, { onDelete: "restrict" }),
  kind: text("kind").notNull().default("terms"),
  source: text("source").notNull(), // register | reaccept | google
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: createdAt(),
});

export const userPreferences = pgTable(
  "user_preferences",
  {
    id: uuidId(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    scope: text("scope").notNull(),
    value: jsonb("value").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("user_preferences_user_scope_idx").on(t.userId, t.scope)],
);
