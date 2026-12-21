import { integer, jsonb, pgTable, text } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { subjects, topics } from "../../learning/server/schema";
import { studentProfiles } from "../../students/server/schema";

export const tutors = pgTable("tutors", {
  id: uuidId(),
  slug: text("slug").notNull().unique(), // terry
  name: text("name").notNull(),
  roleDescription: text("role_description").notNull().default(""),
  /** Self-hosted GLB path (local integration only until licensing is verified). */
  modelPath: text("model_path"),
  posterPath: text("poster_path"),
  /** active | degraded */
  status: text("status").default("active").notNull(),
  createdAt: createdAt(),
});

export const tutorConversations = pgTable("tutor_conversations", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  tutorId: uuidRef("tutor_id")
    .notNull()
    .references(() => tutors.id, { onDelete: "restrict" }),
  subjectId: uuidRef("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  topicId: uuidRef("topic_id").references(() => topics.id, { onDelete: "set null" }),
  title: text("title").notNull().default("New conversation"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const tutorMessages = pgTable("tutor_messages", {
  id: uuidId(),
  conversationId: uuidRef("conversation_id")
    .notNull()
    .references(() => tutorConversations.id, { onDelete: "cascade" }),
  /** user | assistant | system */
  role: text("role").notNull(),
  contentMd: text("content_md").notNull(),
  modelName: text("model_name"),
  tokensIn: integer("tokens_in"),
  tokensOut: integer("tokens_out"),
  /** e.g. { lessonId, topicId, source: "degraded" | "llm" } */
  contextRefs: jsonb("context_refs").$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: createdAt(),
});
