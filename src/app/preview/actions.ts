"use server";

import { z } from "zod";
import { gradeLearningAnswer } from "@/modules/learning";
import { assertPreviewActionAllowed } from "./preview-mode";

const submitAnswerSchema = z.object({
  stepId: z.string().uuid(),
  optionId: z.string().uuid(),
});

export type SubmitPreviewAnswerInput = z.infer<typeof submitAnswerSchema>;

export type SubmitPreviewAnswerResult =
  | {
      ok: true;
      isCorrect: boolean;
      correctOptionId: string;
      explanationMd: string;
      hintMd: string;
    }
  | { ok: false; error: string };

/**
 * The only mutation-shaped server action in the preview, and it never writes:
 * it validates the submitted IDs and asks the learning module to grade the
 * selected option on the server. Correctness is returned only after grading.
 */
export async function submitPreviewAnswer(
  input: SubmitPreviewAnswerInput,
): Promise<SubmitPreviewAnswerResult> {
  assertPreviewActionAllowed();

  const parsed = submitAnswerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "That answer could not be checked. Please try again." };
  }

  try {
    const grade = await gradeLearningAnswer(parsed.data);
    return { ok: true, ...grade };
  } catch {
    return {
      ok: false,
      error: "This question could not be graded right now. Please try again.",
    };
  }
}
