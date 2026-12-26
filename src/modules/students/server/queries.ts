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
