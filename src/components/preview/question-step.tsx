"use client";

import { useState } from "react";
import {
  submitPreviewAnswer,
  type SubmitPreviewAnswerResult,
} from "@/app/preview/actions";
import { ArrowRightIcon, CheckIcon, CloseIcon } from "@/components/preview/icons";
import { RichText } from "@/components/preview/rich-text";

export type GradedAnswer = Extract<SubmitPreviewAnswerResult, { ok: true }>;

export type GradedAnswerPayload = {
  stepId: string;
  selectedOptionId: string;
  result: GradedAnswer;
};

type InitialAnswer = {
  selectedOptionId: string;
  result: GradedAnswer;
};

type QuestionStepProps = {
  stepId: string;
  title: string;
  promptMd: string;
  options: { id: string; text: string }[];
  initialAnswer?: InitialAnswer;
  onGraded?: (payload: GradedAnswerPayload) => void;
  onContinue?: () => void;
  continueLabel?: string;
};

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

function optionState(
  optionId: string,
  selectedOptionId: string | null,
  result: GradedAnswer | null,
): "default" | "selected" | "correct" | "incorrect" | "dim" {
  if (!result) {
    return selectedOptionId === optionId ? "selected" : "default";
  }
  if (optionId === result.correctOptionId) return "correct";
  if (optionId === selectedOptionId) return "incorrect";
  return "dim";
}

export function QuestionStep({
  stepId,
  title,
  promptMd,
  options,
  initialAnswer,
  onGraded,
  onContinue,
  continueLabel = "Continue",
}: QuestionStepProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(
    initialAnswer?.selectedOptionId ?? null,
  );
  const [result, setResult] = useState<GradedAnswer | null>(
    initialAnswer?.result ?? null,
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locked = pending || result !== null;
  const inputName = `preview-answer-${stepId}`;
  const promptId = `preview-prompt-${stepId}`;

  async function handleCheck() {
    if (!selectedOptionId || locked) return;
    setPending(true);
    setError(null);
    try {
      const response = await submitPreviewAnswer({
        stepId,
        optionId: selectedOptionId,
      });
      if (!response.ok) {
        setError(response.error);
        return;
      }
      setResult(response);
      onGraded?.({ stepId, selectedOptionId, result: response });
    } catch {
      setError(
        "We could not reach the grading check. Make sure the dev server is running, then try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <p className="np-kicker np-kicker-red">Check your understanding</p>
      <h2 className="mt-3 text-[28px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1d1d1f] sm:text-[32px]">
        {title}
      </h2>
      <p
        id={promptId}
        className="mt-4 text-[19px] font-medium leading-[1.45] tracking-[-0.018em] text-[#1d1d1f] sm:text-[21px] [&_strong]:font-semibold [&_strong]:text-[#c81e2a]"
      >
        <RichText text={promptMd} />
      </p>

      <div
        role="radiogroup"
        aria-labelledby={promptId}
        className="mt-6 grid gap-3"
      >
        {options.map((option, index) => {
          const state = optionState(option.id, selectedOptionId, result);
          const letter = OPTION_LETTERS[index] ?? String(index + 1);
          const isSelected = selectedOptionId === option.id;

          return (
            <label
              key={option.id}
              className="np-option"
              data-state={state}
            >
              <input
                type="radio"
                name={inputName}
                value={option.id}
                checked={isSelected}
                disabled={locked}
                onChange={() => {
                  if (!locked) {
                    setSelectedOptionId(option.id);
                    if (error) setError(null);
                  }
                }}
                className="sr-only"
              />
              <span className="np-option-mark" aria-hidden="true">
                {state === "correct" ? (
                  <CheckIcon className="h-3.5 w-3.5" />
                ) : state === "incorrect" ? (
                  <CloseIcon className="h-3.5 w-3.5" />
                ) : (
                  letter
                )}
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-medium leading-[1.4] tracking-[-0.016em] text-[#1d1d1f] sm:text-[17px]">
                {option.text}
              </span>
              {result && state === "correct" && (
                <span className="ml-auto shrink-0 text-[12px] font-semibold leading-none text-[#1f7a55]">
                  Correct
                </span>
              )}
              {result && state === "incorrect" && (
                <span className="ml-auto shrink-0 text-[12px] font-semibold leading-none text-[#c81e2a]">
                  Your answer
                </span>
              )}
            </label>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-[20px] border border-[#c81e2a]/25 bg-[#fdf0f0] px-4 py-3 text-[14px] leading-[1.5] text-[#9f1620]"
        >
          {error}
        </p>
      )}

      {result && (
        <div
          role="status"
          aria-live="polite"
          className={[
            "np-pop mt-6 rounded-[20px] border p-5 sm:p-6",
            result.isCorrect
              ? "border-[#b9dacb] bg-[#eff8f4]"
              : "border-[#f0c6c9] bg-[#fdf2f2]",
          ].join(" ")}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={[
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                result.isCorrect
                  ? "bg-[#1f7a55] text-white"
                  : "bg-[#c81e2a] text-white",
              ].join(" ")}
              aria-hidden="true"
            >
              {result.isCorrect ? (
                <CheckIcon className="h-4 w-4" />
              ) : (
                <CloseIcon className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={[
                  "text-[17px] font-semibold leading-[1.3] tracking-[-0.018em]",
                  result.isCorrect ? "text-[#175c40]" : "text-[#9f1620]",
                ].join(" ")}
              >
                {result.isCorrect ? "Correct. Nicely done." : "Not quite. Here's why."}
              </p>
              <p className="mt-2 text-[15px] leading-[1.55] tracking-[-0.016em] text-[#1d1d1f]">
                <RichText text={result.explanationMd} />
              </p>
              {!result.isCorrect && result.hintMd && (
                <p className="mt-3 border-t border-[#e7bfc2] pt-3 text-[13px] leading-[1.5] tracking-[-0.012em] text-[#707070]">
                  <span className="font-semibold text-[#1d1d1f]">Hint:</span>{" "}
                  <RichText text={result.hintMd} />
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#e6e6e8] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] leading-[1.4] text-[#86868b]">
          {result
            ? "Feedback comes from the seeded question record."
            : "Your answer is graded by a server action after you submit."}
        </p>
        {result ? (
          onContinue ? (
            <button type="button" onClick={onContinue} className="np-btn np-btn-ink">
              {continueLabel}
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          ) : null
        ) : (
          <button
            type="button"
            onClick={handleCheck}
            disabled={!selectedOptionId || pending}
            aria-busy={pending || undefined}
            className="np-btn np-btn-primary"
          >
            {pending ? "Checking…" : "Check answer"}
            {!pending && <ArrowRightIcon className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
