import { boolean, integer, pgTable, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { subjects, topics } from "../../learning/server/schema";
import { studentProfiles } from "../../students/server/schema";
import { user } from "../../identity/server/schema";

export const examProgrammes = pgTable("exam_programmes", {
  id: uuidId(),
  code: text("code").notNull().unique(), // JAMB | WAEC | NECO | BECE | KCSE | NSC | CAMBRIDGE | IB | SAT
  name: text("name").notNull(),
  region: text("region").notNull().default(""),
  description: text("description").notNull().default(""),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const examProgrammeSubjects = pgTable(
  "exam_programme_subjects",
  {
    id: uuidId(),
    programmeId: uuidRef("programme_id")
      .notNull()
      .references(() => examProgrammes.id, { onDelete: "cascade" }),
    subjectId: uuidRef("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("exam_prog_subject_idx").on(t.programmeId, t.subjectId)],
);

export const questionBanks = pgTable("question_banks", {
  id: uuidId(),
  programmeId: uuidRef("programme_id")
    .notNull()
    .references(() => examProgrammes.id, { onDelete: "restrict" }),
  subjectId: uuidRef("subject_id")
    .notNull()
    .references(() => subjects.id, { onDelete: "restrict" }),
  title: text("title").notNull(),
  /** north_authored | imported — imported requires rightsAttested = true */
  source: text("source").notNull().default("north_authored"),
  rightsAttested: boolean("rights_attested").default(false).notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const examQuestions = pgTable("exam_questions", {
  id: uuidId(),
  bankId: uuidRef("bank_id")
    .notNull()
    .references(() => questionBanks.id, { onDelete: "cascade" }),
  topicId: uuidRef("topic_id").references(() => topics.id, { onDelete: "set null" }),
  currentVersion: integer("current_version").default(1).notNull(),
  /** draft | published */
  status: text("status").default("draft").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const examQuestionVersions = pgTable(
  "exam_question_versions",
  {
    id: uuidId(),
    questionId: uuidRef("question_id")
      .notNull()
      .references(() => examQuestions.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    promptMd: text("prompt_md").notNull(),
    explanationMd: text("explanation_md").notNull().default(""),
    difficulty: integer("difficulty").default(2).notNull(), // 1..5
    marks: integer("marks").default(1).notNull(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("exam_qv_question_version_idx").on(t.questionId, t.version)],
);

export const examQuestionOptions = pgTable("exam_question_options", {
  id: uuidId(),
  questionVersionId: uuidRef("question_version_id")
    .notNull()
    .references(() => examQuestionVersions.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").default(0).notNull(),
  text: text("text").notNull(),
  isCorrect: boolean("is_correct").default(false).notNull(),
});

export const examSessions = pgTable("exam_sessions", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  programmeId: uuidRef("programme_id")
    .notNull()
    .references(() => examProgrammes.id, { onDelete: "restrict" }),
  subjectId: uuidRef("subject_id")
    .notNull()
    .references(() => subjects.id, { onDelete: "restrict" }),
  /** practice | simulation */
  mode: text("mode").notNull().default("practice"),
  /** in_progress | submitted | graded */
  status: text("status").default("in_progress").notNull(),
  timeLimitSec: integer("time_limit_sec"),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  gradedAt: timestamp("graded_at", { withTimezone: true }),
  score: real("score"),
  maxScore: real("max_score"),
});

export const examAttemptItems = pgTable(
  "exam_attempt_items",
  {
    id: uuidId(),
    sessionId: uuidRef("session_id")
      .notNull()
      .references(() => examSessions.id, { onDelete: "cascade" }),
    questionId: uuidRef("question_id")
      .notNull()
      .references(() => examQuestions.id, { onDelete: "restrict" }),
    questionVersionId: uuidRef("question_version_id")
      .notNull()
      .references(() => examQuestionVersions.id, { onDelete: "restrict" }),
    selectedOptionId: uuidRef("selected_option_id").references(() => examQuestionOptions.id, { onDelete: "set null" }),
    isCorrect: boolean("is_correct"),
    awardedMarks: real("awarded_marks"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("exam_items_session_question_idx").on(t.sessionId, t.questionId)],
);

export const regradeRecords = pgTable("regrade_records", {
  id: uuidId(),
  sessionId: uuidRef("session_id")
    .notNull()
    .references(() => examSessions.id, { onDelete: "cascade" }),
  actorId: text("actor_id")
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  reason: text("reason").notNull(),
  oldScore: real("old_score"),
  newScore: real("new_score"),
  createdAt: createdAt(),
});
