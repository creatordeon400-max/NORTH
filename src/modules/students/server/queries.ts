import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import { studentProfiles } from "./schema";

export type StudentSafeguardingState = {
  displayName: string | null;
  dateOfBirth: string | null;
  ageYears: number | null;
  guardianConsentGiven: boolean;
  classLevel: string | null;
  schoolName: string | null;
  onboardingCompletedAt: string | null;
};

export function computeAgeYears(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) {
    return null;
  }
  const dob = new Date(`${dateOfBirth}T00:00:00Z`);
  if (Number.isNaN(dob.getTime())) {
    return null;
  }
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())) {
    age -= 1;
  }
  return age;
}

export type StudentProfileRow = typeof studentProfiles.$inferSelect;

/** Load the account's student profile row, or null if none exists yet. */
export async function getStudentProfileRow(
  userId: string,
): Promise<StudentProfileRow | null> {
  const [profile] = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, userId))
    .limit(1);
  return profile ?? null;
}

/**
 * Create-or-update the account's student profile from a validated patch.
 * Sets onboardingCompletedAt on first save. Caller owns authentication
 * and input validation (see profile actions).
 */
export async function saveStudentProfileRow(
  userId: string,
  patch: {
    displayName: string;
    schoolName: string | null;
    classLevel: string | null;
    targetExams: string[];
    goals: string | null;
    preferences: Record<string, unknown>;
  },
): Promise<StudentProfileRow> {
  const existing = await getStudentProfileRow(userId);
  if (!existing) {
    const [created] = await db
      .insert(studentProfiles)
      .values({
        userId,
        displayName: patch.displayName,
        schoolName: patch.schoolName,
        classLevel: patch.classLevel,
        targetExams: patch.targetExams,
        goals: patch.goals,
        preferences: patch.preferences,
        onboardingCompletedAt: new Date().toISOString().slice(0, 10),
      })
      .returning();
    return created;
  }
  const [updated] = await db
    .update(studentProfiles)
    .set({ ...patch })
    .where(eq(studentProfiles.userId, userId))
    .returning();
  return updated;
}

export async function getStudentSafeguardingState(
  userId: string,
): Promise<StudentSafeguardingState | null> {
  const [profile] = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, userId))
    .limit(1);
  if (!profile) {
    return null;
  }

  return {
    displayName: profile.displayName ?? null,
    dateOfBirth: profile.dateOfBirth ?? null,
    ageYears: computeAgeYears(profile.dateOfBirth ?? null),
    guardianConsentGiven: profile.guardianConsentGiven,
    classLevel: profile.classLevel ?? null,
    schoolName: profile.schoolName ?? null,
    onboardingCompletedAt: profile.onboardingCompletedAt ?? null,
  };
}
