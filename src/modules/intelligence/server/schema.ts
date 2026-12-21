import { integer, pgTable, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createdAt, uuidId, uuidRef } from "../../../lib/schema-helpers";
import { subjects, topics } from "../../learning/server/schema";
import { studentProfiles } from "../../students/server/schema";

/** Point-in-time derived mastery. Source events stay in Learning/Exams. */
export const masterySnapshots = pgTable("mastery_snapshots", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  subjectId: uuidRef("subject_id")
    .notNull()
    .references(() => subjects.id, { onDelete: "cascade" }),
  topicId: uuidRef("topic_id").references(() => topics.id, { onDelete: "cascade" }),
  masteryPct: real("mastery_pct").notNull(),
  attempts: integer("attempts").default(0).notNull(),
  correct: integer("correct").default(0).notNull(),
  windowDays: integer("window_days").default(30).notNull(),
  computedAt: timestamp("computed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const recommendations = pgTable("recommendations", {
  id: uuidId(),
  studentId: uuidRef("student_id")
    .notNull()
    .references(() => studentProfiles.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // review_topic | next_lesson | exam_practice | study_plan
  title: text("title").notNull(),
  bodyMd: text("body_md").notNull(),
  refKind: text("ref_kind"),
  refId: uuidRef("ref_id"),
  createdAt: createdAt(),
  dismissedAt: timestamp("dismissed_at", { withTimezone: true }),
});

export const studentAchievements = pgTable(
  "student_achievements",
  {
    id: uuidId(),
    studentId: uuidRef("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    title: text("title").notNull(),
    earnedAt: timestamp("earned_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("achievements_student_code_idx").on(t.studentId, t.code)],
);
