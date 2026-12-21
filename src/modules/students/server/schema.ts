import { boolean, date, jsonb, pgTable, text } from "drizzle-orm/pg-core";
import { createdAt, updatedAt, uuidId } from "../../../lib/schema-helpers";
import { user } from "../../identity/server/schema";

/** Student profile, separate from account identity. One profile per user. */
export const studentProfiles = pgTable("student_profiles", {
  id: uuidId(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  schoolName: text("school_name"),
  classLevel: text("class_level"),
  dateOfBirth: date("date_of_birth"),
  guardianConsentGiven: boolean("guardian_consent_given").default(false).notNull(),
  targetExams: text("target_exams").array().default([]).notNull(),
  goals: text("goals"),
  preferences: jsonb("preferences").$type<Record<string, unknown>>().default({}).notNull(),
  timezone: text("timezone").default("Africa/Lagos").notNull(),
  locale: text("locale").default("en").notNull(),
  avatarPath: text("avatar_path"),
  onboardingCompletedAt: date("onboarding_completed_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});
