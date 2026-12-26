"use client";

import { useState } from "react";
import Link from "next/link";
import type { LessonStepView, LessonView } from "@/modules/learning";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
} from "@/components/preview/icons";
import {
  markPreviewLessonComplete,
  previewLessonKey,
  recordPreviewAttempt,
  usePreviewState,
} from "@/components/preview/preview-store";
import { QuestionStep, type GradedAnswer } from "@/components/preview/question-step";
import { OdometerStat } from "@/components/preview/odometer-stat";
import { RichText } from "@/components/preview/rich-text";

type LessonPlayerProps = {
  lesson: LessonView;
};

type SavedAnswer = {
  selectedOptionId: string;
  result: GradedAnswer;
};

function scrollPageTop() {
  if (typeof window === "undefined") return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const { subject, topic, lesson: lessonMeta, steps } = lesson;
  const state = usePreviewState();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, SavedAnswer>>({});

  const lessonKey = previewLessonKey(subject.slug, topic.slug, lessonMeta.slug);
  const isCompleted = state.completedLessons.includes(lessonKey);
  const questionCount = steps.filter((step) => step.kind === "question").length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((item) => item.result.isCorrect).length;

  if (steps.length === 0) {
    return (
      <div className="np-card mx-auto max-w-[760px] px-6 py-14 text-center">
        <p className="text-[17px] font-semibold text-[#1d1d1f]">
          This lesson has no published steps yet.
        </p>
        <Link href={`/preview/learn/${subject.slug}`} className="np-btn np-btn-outline mt-6">
          Back to {subject.name}
        </Link>
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(currentIndex, 0), steps.length - 1);
  const currentStep = steps[safeIndex];
  const nextStep: LessonStepView | undefined = steps[safeIndex + 1];
  const nextLabel =
    nextStep?.kind === "question"
      ? "Check your understanding"
      : nextStep?.kind === "summary"
        ? "View lesson summary"
        : "Continue";

  function goToStep(index: number) {
    const bounded = Math.min(Math.max(index, 0), steps.length - 1);
    setCurrentIndex(bounded);
    scrollPageTop();
  }

  function handleGraded(
    payload: { stepId: string; selectedOptionId: string; result: GradedAnswer },
    questionId: string,
  ) {
    setAnswers((current) => ({
      ...current,
      [payload.stepId]: {
        selectedOptionId: payload.selectedOptionId,
        result: payload.result,
      },
    }));

    recordPreviewAttempt({
      stepId: payload.stepId,
      questionId,
      selectedOptionId: payload.selectedOptionId,
      correctOptionId: payload.result.correctOptionId,
      isCorrect: payload.result.isCorrect,
      subjectSlug: subject.slug,
      topicSlug: topic.slug,
      lessonSlug: lessonMeta.slug,
      lessonTitle: lessonMeta.title,
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <section
        className="np-card min-w-0 p-6 sm:p-8 lg:p-10"
        aria-label={`Lesson: ${lessonMeta.title}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6e6e8] pb-5">
          <div>
            <p className="np-kicker np-kicker-bare text-[#86868b]">
              {subject.name} · {topic.title}
            </p>
            <p className="mt-1 text-[13px] leading-[1.4] text-[#707070]">
              {lessonMeta.strand || `Estimated ${lessonMeta.estimatedMinutes} min`}
            </p>
          </div>
          <span className="text-[12px] font-medium leading-none text-[#707070] tabular-nums">
            Step {safeIndex + 1} of {steps.length}
          </span>
        </div>

        <div className="np-segment-track mt-5" aria-hidden="true">
          {steps.map((step, index) => (
            <span
              key={step.id}
              className="np-segment"
              data-filled={index <= safeIndex ? "true" : "false"}
            />
          ))}
        </div>

        <div className="mt-8">
          {currentStep.kind === "question" && currentStep.question ? (
            <QuestionStep
              key={currentStep.id}
              stepId={currentStep.id}
              title={currentStep.title}
              promptMd={currentStep.question.promptMd}
              options={currentStep.question.options}
              initialAnswer={answers[currentStep.id]}
              onGraded={(payload) =>
                handleGraded(payload, currentStep.question?.id ?? "")
              }
              onContinue={
                safeIndex < steps.length - 1 ? () => goToStep(safeIndex + 1) : undefined
              }
              continueLabel={nextLabel}
            />
          ) : currentStep.kind === "summary" ? (
            <div className="np-pop">
              <p className="np-kicker np-kicker-red">Lesson summary</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1d1d1f] sm:text-[40px]">
                You&apos;ve reached the end of {lessonMeta.title}.
              </h2>
              <p className="mt-4 max-w-[600px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
                This run is yours to review. Mark the lesson complete when you are ready,
                then keep the idea warm with a short practice set.
              </p>

              <div className="mt-7 grid gap-3 rounded-[20px] bg-[#f5f5f7] p-5 sm:grid-cols-3 sm:p-6">
                <div>
                  <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
                    Checks answered
                  </p>
                  <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-[#1d1d1f] tabular-nums">
                    <OdometerStat value={answeredCount} />
                    <span className="ml-1 text-[14px] font-normal text-[#86868b]">
                      / {questionCount}
                    </span>
                  </p>
                </div>
                <div className="border-t border-[#d6d6d6] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
                    Correct in this run
                  </p>
                  <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-[#1d1d1f] tabular-nums">
                    <OdometerStat value={correctCount} />
                  </p>
                </div>
                <div className="border-t border-[#d6d6d6] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
                    Browser progress
                  </p>
                  <p className="mt-2 text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-[#1d1d1f]">
                    {isCompleted ? "Completed" : "Not marked yet"}
                  </p>
                </div>
              </div>

              {!isCompleted ? (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => markPreviewLessonComplete(lessonKey)}
                    className="np-btn np-btn-primary"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Mark lesson complete
                  </button>
                  <Link
                    href={`/preview/practice/${subject.slug}`}
                    className="np-btn np-btn-outline"
                  >
                    Practice {subject.name}
                  </Link>
                  <Link href={`/preview/learn/${subject.slug}`} className="np-btn np-btn-quiet">
                    Subject overview
                  </Link>
                </div>
              ) : (
                <>
                  <p
                    role="status"
                    className="np-pop mt-6 inline-flex items-center gap-2 rounded-full border border-[#b9dacb] bg-[#eff8f4] px-4 py-2 text-[13px] font-medium leading-none text-[#175c40]"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    Lesson saved to this browser preview
                  </p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Link
                      href={`/preview/practice/${subject.slug}`}
                      className="np-btn np-btn-ink"
                    >
                      Practice {subject.name}
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/preview/learn/${subject.slug}`}
                      className="np-btn np-btn-outline"
                    >
                      Subject overview
                    </Link>
                    <Link href="/preview/dashboard" className="np-btn np-btn-quiet">
                      Back to dashboard
                    </Link>
                  </div>
                </>
              )}

              <p className="mt-5 text-[12px] leading-[1.5] text-[#86868b]">
                This summary reflects only the checks answered in this run. Completion is
                saved only in this browser.
              </p>
            </div>
          ) : (
            <article>
              <p className="np-kicker np-kicker-red">Lesson note</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1d1d1f] sm:text-[40px]">
                {currentStep.title}
              </h2>
              <div className="np-prose mt-5 max-w-[640px] sm:text-[19px] sm:leading-[1.6]">
                {currentStep.bodyMd ? (
                  <RichText text={currentStep.bodyMd} />
                ) : (
                  <span className="text-[#707070]">
                    This step has no body text. Continue to the next step.
                  </span>
                )}
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#e6e6e8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                {safeIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() => goToStep(safeIndex - 1)}
                    className="np-btn np-btn-quiet"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    Previous
                  </button>
                ) : (
                  <Link href={`/preview/learn/${subject.slug}`} className="np-btn np-btn-quiet">
                    <ArrowLeftIcon className="h-4 w-4" />
                    Subject overview
                  </Link>
                )}
                {safeIndex < steps.length - 1 && (
                  <button
                    type="button"
                    onClick={() => goToStep(safeIndex + 1)}
                    className="np-btn np-btn-primary"
                  >
                    {nextLabel}
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </article>
          )}
        </div>
      </section>

      <aside className="rounded-[28px] border border-[#d6d6d6] bg-[#f5f5f7] p-5 lg:sticky lg:top-[128px]">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="np-kicker np-kicker-bare text-[#707070]">Lesson map</p>
          <span className="text-[12px] font-medium leading-none text-[#86868b] tabular-nums">
            {safeIndex + 1} / {steps.length}
          </span>
        </div>

        <ol className="mt-4 space-y-1">
          {steps.map((step, index) => {
            const saved = answers[step.id]?.result;
            const isCurrent = index === safeIndex;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={[
                    "flex w-full items-center gap-3 rounded-[16px] px-2.5 py-2.5 text-left transition-colors duration-150",
                    isCurrent ? "bg-white" : "hover:bg-white/60",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums",
                      isCurrent
                        ? "border-[#1d1d1f] bg-[#1d1d1f] text-white"
                        : saved
                          ? saved.isCorrect
                            ? "border-[#1f7a55] bg-[#eff8f4] text-[#1f7a55]"
                            : "border-[#c81e2a] bg-[#fdf2f2] text-[#c81e2a]"
                          : "border-[#d6d6d6] bg-white text-[#707070]",
                    ].join(" ")}
                    aria-hidden="true"
                  >
                    {saved ? (
                      saved.isCorrect ? (
                        <CheckIcon className="h-3 w-3" />
                      ) : (
                        <CloseIcon className="h-3 w-3" />
                      )
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium leading-[1.4] tracking-[-0.012em] text-[#1d1d1f]">
                    {step.title}
                  </span>
                  {isCurrent && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c81e2a]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 border-t border-[#d6d6d6] px-1 pt-4">
          <p className="text-[12px] leading-[1.55] tracking-[-0.01em] text-[#707070]">
            Your place and answers stay in this browser preview. Nothing is written to the
            database.
          </p>
        </div>
      </aside>
    </div>
  );
}
