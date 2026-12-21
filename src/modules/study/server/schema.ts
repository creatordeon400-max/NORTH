import { boolean, integer, pgTable, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { subjects } from "../../learning/server/schema";
import { studentProfiles } from "../../students/server/schema";

export const noteFolders = pgTable("note_folders", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: createdAt(),
});

export const studyNotes = pgTable("study_notes", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  folderId: uuidRef("folder_id").references(() => noteFolders.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  bodyMd: text("body_md").notNull().default(""),
  tags: text("tags").array().default([]).notNull(),
  pinned: boolean("pinned").default(false).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const flashcardDecks = pgTable("flashcard_decks", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  subjectId: uuidRef("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const flashcards = pgTable("flashcards", {
  id: uuidId(),
  deckId: uuidRef("deck_id")
    .notNull()
    .references(() => flashcardDecks.id, { onDelete: "cascade" }),
  frontMd: text("front_md").notNull(),
  backMd: text("back_md").notNull(),
  easeFactor: real("ease_factor").default(2.5).notNull(),
  intervalDays: integer("interval_days").default(0).notNull(),
  repetitions: integer("repetitions").default(0).notNull(),
  lapses: integer("lapses").default(0).notNull(),
  dueAt: timestamp("due_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const flashcardReviews = pgTable("flashcard_reviews", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  flashcardId: uuidRef("flashcard_id")
    .notNull()
    .references(() => flashcards.id, { onDelete: "cascade" }),
  grade: integer("grade").notNull(), // 0 again | 1 hard | 2 good | 3 easy
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const studyDocuments = pgTable("study_documents", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  storageKey: text("storage_key").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  /** processing | ready | failed */
  status: text("status").default("processing").notNull(),
  extractedText: text("extracted_text"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const savedResources = pgTable(
  "saved_resources",
  {
    id: uuidId(),
    studentId: uuidRef("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    /** lesson | question | note | url */
    kind: text("kind").notNull(),
    refId: uuidRef("ref_id"),
    url: text("url"),
    title: text("title").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("saved_res_student_kind_ref_idx").on(t.studentId, t.kind, t.refId)],
);
