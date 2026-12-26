import { z } from "zod";
import type { StudentProfile } from "@/lib/student-store";

/**
 * Pure mapping between the browser-local StudentProfile shape (student-store)
 * and the student_profiles database row. No database imports here — queries
 * and server actions own persistence. Local-only fields (course/stage/etc.)
 * are preserved in the row's `preferences` jsonb; there are no duplicate tables.
 */

/** Server-side validation mirroring the client store's slicing limits. */
export const studentProfileInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  examYear: z.string().trim().max(4).default("2026"),
  goal: z.string().trim().max(160).default(""),
  course: z.string().trim().max(40).default(""),
  stage: z.string().trim().max(40).default("senior-secondary"),
  country: z.string().trim().max(60).default("Nigeria"),
  institution: z.string().trim().max(120).default(""),
  facultyId: z.string().trim().max(80).default(""),
  departmentId: z.string().trim().max(80).default(""),
  programmeId: z.string().trim().max(80).default(""),
  level: z.string().trim().max(40).default(""),
  className: z.string().trim().max(40).default(""),
  examGoals: z.array(z.string().trim().min(1).max(40)).max(12).default(["JAMB"]),
  skills: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
});

export type StudentProfileInput = z.infer<typeof studentProfileInputSchema>;

export type StudentProfileDbPatch = {
  displayName: string;
  schoolName: string | null;
  classLevel: string | null;
  targetExams: string[];
  goals: string | null;
  preferences: {
    examYear: string;
    course: string;
    stage: string;
    country: string;
    facultyId: string;
    departmentId: string;
    programmeId: string;
    level: string;
    className: string;
    skills: string[];
  };
};

/** Local browser profile → database row patch (create or update). */
export function toStudentProfileDbPatch(p: StudentProfile): StudentProfileDbPatch {
  return {
    displayName: p.name,
    schoolName: p.institution || null,
    classLevel: p.className || p.level || null,
    targetExams: p.examGoals,
    goals: p.goal || null,
    preferences: {
      examYear: p.examYear,
      course: p.course,
      stage: p.stage,
      country: p.country,
      facultyId: p.facultyId,
      departmentId: p.departmentId,
      programmeId: p.programmeId,
      level: p.level,
      className: p.className,
      skills: p.skills,
    },
  };
}

type DbProfileRow = {
  displayName: string | null;
  schoolName: string | null;
  classLevel: string | null;
  targetExams: string[];
  goals: string | null;
  preferences: Record<string, unknown>;
};

function prefString(prefs: Record<string, unknown>, key: string, fallback: string): string {
  const v = prefs[key];
  return typeof v === "string" ? v : fallback;
}

function prefStringArray(prefs: Record<string, unknown>, key: string, fallback: string[]): string[] {
  const v = prefs[key];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : fallback;
}

/** Database row → local browser profile shape (inverse of toStudentProfileDbPatch). */
export function fromStudentProfileDbRow(row: DbProfileRow): StudentProfile {
  const prefs = row.preferences ?? {};
  return {
    name: row.displayName ?? "",
    examYear: prefString(prefs, "examYear", "2026"),
    goal: row.goals ?? "",
    course: prefString(prefs, "course", "") as StudentProfile["course"],
    stage: (prefString(prefs, "stage", "senior-secondary") || "senior-secondary") as StudentProfile["stage"],
    country: prefString(prefs, "country", "Nigeria"),
    institution: row.schoolName ?? "",
    facultyId: prefString(prefs, "facultyId", ""),
    departmentId: prefString(prefs, "departmentId", ""),
    programmeId: prefString(prefs, "programmeId", ""),
    level: prefString(prefs, "level", ""),
    className: prefString(prefs, "className", row.classLevel ?? ""),
    examGoals: row.targetExams.length > 0 ? row.targetExams : ["JAMB"],
    skills: prefStringArray(prefs, "skills", []),
  };
}
