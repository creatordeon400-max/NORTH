"use server";

import type { StudentProfile } from "@/lib/student-store";
import { getCurrentSession } from "@/modules/identity";
import {
  fromStudentProfileDbRow,
  getStudentProfileRow,
  saveStudentProfileRow,
  studentProfileInputSchema,
  toStudentProfileDbPatch,
} from "@/modules/students";

export type AccountProfileState =
  | { signedIn: false }
  | {
      signedIn: true;
      email: string;
      role: string;
      profile: StudentProfile | null;
    };

/** Load the signed-in account's database profile (null profile = none saved yet). */
export async function loadAccountProfile(): Promise<AccountProfileState> {
  const session = await getCurrentSession();
  if (!session) {
    return { signedIn: false };
  }
  const row = await getStudentProfileRow(session.user.id);
  return {
    signedIn: true,
    email: session.user.email,
    role: session.user.role ?? "student",
    profile: row ? fromStudentProfileDbRow(row) : null,
  };
}

export type SaveAccountProfileResult =
  | { ok: true }
  | { ok: false; error: string };

/** Save the browser profile to the signed-in account's database row. */
export async function saveAccountProfile(
  input: unknown,
): Promise<SaveAccountProfileResult> {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false, error: "Sign in to save your profile to your account." };
  }
  const parsed = studentProfileInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Profile details are invalid. Check the fields and try again." };
  }
  const local: StudentProfile = {
    ...(parsed.data as unknown as StudentProfile),
    course: (parsed.data.course || "") as StudentProfile["course"],
    stage: (parsed.data.stage || "senior-secondary") as StudentProfile["stage"],
  };
  await saveStudentProfileRow(session.user.id, toStudentProfileDbPatch(local));
  return { ok: true };
}
