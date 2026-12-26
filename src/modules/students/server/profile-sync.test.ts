import { describe, expect, it } from "vitest";
import type { StudentProfile } from "@/lib/student-store";
import {
  fromStudentProfileDbRow,
  studentProfileInputSchema,
  toStudentProfileDbPatch,
} from "./profile-sync";

const sample: StudentProfile = {
  name: "Ada Lovelace",
  examYear: "2027",
  goal: "Engineering at UNILAG",
  course: "engineering",
  stage: "senior-secondary",
  country: "Nigeria",
  institution: "Example College",
  facultyId: "engineering",
  departmentId: "mechanical",
  programmeId: "beng-mech",
  level: "SS3",
  className: "SS3 A",
  examGoals: ["JAMB", "WAEC"],
  skills: ["algebra"],
};

describe("student profile sync mapping", () => {
  it("round-trips local profile through the DB patch shape", () => {
    const patch = toStudentProfileDbPatch(sample);
    expect(patch.displayName).toBe("Ada Lovelace");
    expect(patch.schoolName).toBe("Example College");
    expect(patch.classLevel).toBe("SS3 A");
    expect(patch.targetExams).toEqual(["JAMB", "WAEC"]);
    const back = fromStudentProfileDbRow({
      displayName: patch.displayName,
      schoolName: patch.schoolName,
      classLevel: patch.classLevel,
      targetExams: patch.targetExams,
      goals: patch.goals,
      preferences: patch.preferences as unknown as Record<string, unknown>,
    });
    expect(back).toEqual(sample);
  });

  it("maps empty optional fields to null columns", () => {
    const patch = toStudentProfileDbPatch({ ...sample, institution: "", goal: "", className: "", level: "" });
    expect(patch.schoolName).toBeNull();
    expect(patch.goals).toBeNull();
    expect(patch.classLevel).toBeNull();
  });

  it("validates input and rejects oversize values", () => {
    expect(studentProfileInputSchema.safeParse(sample).success).toBe(true);
    expect(studentProfileInputSchema.safeParse({ ...sample, name: "x".repeat(61) }).success).toBe(false);
    expect(studentProfileInputSchema.safeParse({ ...sample, name: "  " }).success).toBe(false);
    expect(studentProfileInputSchema.safeParse({ ...sample, examGoals: Array(13).fill("JAMB") }).success).toBe(false);
  });
});
