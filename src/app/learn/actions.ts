"use server";

import { z } from "zod";
import { gradeLearningAnswer } from "@/modules/learning";

const schema = z.object({ stepId: z.string().uuid(), optionId: z.string().uuid() });

export type SubmitAnswerInput = z.infer<typeof schema>;
export type SubmitAnswerResult =
  | { ok: true; isCorrect: boolean; correctOptionId: string; explanationMd: string; hintMd: string }
  | { ok: false; error: string };

/**
 * Grades a learning/practice answer server-side. Never exposes the answer key
 * before submission. Read-only: no attempt/progress rows are written.
 */
export async function submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "That answer could not be checked. Please try again." };
  try {
    const grade = await gradeLearningAnswer(parsed.data);
    return { ok: true, ...grade };
  } catch {
    return { ok: false, error: "This question could not be graded right now. Please try again." };
  }
}
