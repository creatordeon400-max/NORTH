import { boolean, integer, pgTable, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { studentProfiles } from "../../students/server/schema";

export const subjects = pgTable("subjects", {
  id: uuidId(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  colorToken: text("color_token").notNull().default("north-red"),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const topics = pgTable(
  "topics",
  {
    id: uuidId(),
    subjectId: uuidRef("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("topics_subject_slug_idx").on(t.subjectId, t.slug)],
);

export const lessons = pgTable("lessons", {
  id: uuidId(),
  subjectId: uuidRef("subject_id")
    .notNull()
    .references(() => subjects.id, { onDelete: "restrict" }),
  topicId: uuidRef("topic_id").references(() => topics.id, { onDelete: "set null" }),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  strand: text("strand").notNull().default(""),
  summary: text("summary").notNull().default(""),
  estimatedMinutes: integer("estimated_minutes").default(15).notNull(),
  /** draft | published */
  status: text("status").default("draft").notNull(),
  version: integer("version").default(1).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const learningQuestions = pgTable("learning_questions", {
  id: uuidId(),
  topicId: uuidRef("topic_id").references(() => topics.id, { onDelete: "set null" }),
  promptMd: text("prompt_md").notNull(),
  explanationMd: text("explanation_md").notNull().default(""),
  hintMd: text("hint_md").notNull().default(""),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const learningQuestionOptions = pgTable("learning_question_options", {
  id: uuidId(),
  questionId: uuidRef("question_id")
    .notNull()
    .references(() => learningQuestions.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").default(0).notNull(),
  text: text("text").notNull(),
  isCorrect: boolean("is_correct").default(false).notNull(),
});

export const lessonSteps = pgTable(
  "lesson_steps",
  {
    id: uuidId(),
    lessonId: uuidRef("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").default(0).notNull(),
    /** content | question | summary */
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    bodyMd: text("body_md"),
    questionId: uuidRef("question_id").references(() => learningQuestions.id, { onDelete: "set null" }),
  },
  (t) => [uniqueIndex("lesson_steps_lesson_order_idx").on(t.lessonId, t.sortOrder)],
);

export const pathEnrolments = pgTable(
  "path_enrolments",
  {
    id: uuidId(),
    studentId: uuidRef("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    subjectId: uuidRef("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("path_enrol_student_subject_idx").on(t.studentId, t.subjectId)],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuidId(),
    studentId: uuidRef("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    lessonId: uuidRef("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    /** not_started | in_progress | completed */
    status: text("status").default("not_started").notNull(),
    currentStep: integer("current_step").default(0).notNull(),
    scorePct: real("score_pct"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("lesson_progress_student_lesson_idx").on(t.studentId, t.lessonId)],
);

/** Immutable learning events — the source of truth for Academic Intelligence. */
export const stepAttempts = pgTable("step_attempts", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  lessonId: uuidRef("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  stepId: uuidRef("step_id")
    .notNull()
    .references(() => lessonSteps.id, { onDelete: "cascade" }),
  questionId: uuidRef("question_id").references(() => learningQuestions.id, { onDelete: "set null" }),
  selectedOptionId: uuidRef("selected_option_id").references(() => learningQuestionOptions.id, { onDelete: "set null" }),
  isCorrect: boolean("is_correct").notNull(),
  answeredAt: timestamp("answered_at", { withTimezone: true }).defaultNow().notNull(),
});
