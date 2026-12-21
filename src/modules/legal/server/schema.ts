import { integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { user } from "../../identity/server/schema";

/** Legal documents: terms | privacy | learning | cookies */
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
  source: text("source").notNull(), // register | reaccept | google
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: createdAt(),
});
