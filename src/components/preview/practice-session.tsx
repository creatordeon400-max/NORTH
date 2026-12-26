"use client";

import { useState } from "react";
import Link from "next/link";
import type { PracticeQuestion, SubjectPractice } from "@/modules/learning";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
} from "@/components/preview/icons";
import {
  recordPreviewAttempt,
  usePreviewState,
} from "@/components/preview/preview-store";
import { QuestionStep, type GradedAnswer } from "@/components/preview/question-step";
import { OdometerStat } from "@/components/preview/odometer-stat";
import { subjectTone } from "@/components/preview/subject-tone";

type PracticeSessionProps = {
  subject: SubjectPractice["subject"];
  lessonCount: number;
  questions: PracticeQuestion[];
};

type SavedResult = {
  selectedOptionId: string;
  result: GradedAnswer;
};

function scrollPageTop() {
  if (typeof window === "undefined") return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

export function PracticeSession({ subject, lessonCount, questions }: PracticeSessionProps) {
  const state = usePreviewState();
  const tone = subjectTone(subject.colorToken);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, SavedResult>>({});
  const [finished, setFinished] = useState(false);
  const [runId, setRunId] = useState(0);

  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter((item) => item.result.isCorrect).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : null;
  const currentQuestion = questions[Math.min(currentIndex, Math.max(questions.length - 1, 0))];

  function handleGraded(
    payload: { stepId: string; selectedOptionId: string; result: GradedAnswer },
    question: PracticeQuestion,
  ) {
    setResults((current) => ({
      ...current,
      [payload.stepId]: {
        selectedOptionId: payload.selectedOptionId,
        result: payload.result,
      },
    }));
    recordPreviewAttempt({
      stepId: payload.stepId,
      questionId: question.questionId,
      selectedOptionId: payload.selectedOptionId,
      correctOptionId: payload.result.correctOptionId,
      isCorrect: payload.result.isCorrect,
      subjectSlug: subject.slug,
      topicSlug: question.topicSlug,
      lessonSlug: question.lessonSlug,
      lessonTitle: question.lessonTitle,
    });
  }

  function handleContinue() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((index) => index + 1);
    } else {
      setFinished(true);
    }
    scrollPageTop();
  }

  function restart() {
    setResults({});
    setCurrentIndex(0);
    setFinished(false);
    setRunId((id) => id + 1);
    scrollPageTop();
  }

  if (questions.length === 0) {
    return (
      <div className="np-card mx-auto max-w-[760px] px-6 py-14 text-center">
        <p className="text-[17px] font-semibold text-[#1d1d1f]">
          No practice questions are published for {subject.name} yet.
        </p>
        <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-[#707070]">
          Try another subject or return to the learning hub to read the lessons that are
          available now.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/preview/practice" className="np-btn np-btn-outline">
            Practice hub
          </Link>
          <Link href={`/preview/learn/${subject.slug}`} className="np-btn np-btn-primary">
            Open {subject.name}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <section className="np-card min-w-0 p-6 sm:p-8 lg:p-10" aria-label={`${subject.name} practice`}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6e6e8] pb-5">
          <div>
            <p className="np-kicker np-kicker-red">Practice · {subject.name}</p>
            <p className="mt-2 text-[13px] leading-[1.43] text-[#707070]">
              {lessonCount} lesson{lessonCount === 1 ? "" : "s"} · {questions.length} server-graded
              check{questions.length === 1 ? "" : "s"}
            </p>
          </div>
          <span className="text-[12px] font-medium leading-none text-[#707070] tabular-nums">
            {finished ? "Complete" : `Question ${currentIndex + 1} of ${questions.length}`}
          </span>
        </div>

        <div className="np-segment-track mt-5" aria-hidden="true">
          {questions.map((question, index) => (
            <span
              key={question.stepId}
              className="np-segment"
              data-filled={
                finished || index < currentIndex || Boolean(results[question.stepId])
                  ? "true"
                  : "false"
              }
            />
          ))}
        </div>

        <div className="mt-8">
          {finished ? (
            <div className="np-pop">
              <p className="np-kicker np-kicker-red">Session summary</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1d1d1f] sm:text-[40px]">
                Practice complete.
              </h2>
              <p className="mt-4 max-w-[600px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
                Here is how this run went. Answers were graded on the server, and this
                summary lives only in the browser preview.
              </p>

              <div className="mt-7 grid gap-3 rounded-[20px] bg-[#f5f5f7] p-5 sm:grid-cols-3 sm:p-6">
                <div>
                  <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
                    Checks answered
                  </p>
                  <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-[#1d1d1f] tabular-nums">
                    <OdometerStat value={answeredCount} />
                    <span className="ml-1 text-[14px] font-normal text-[#86868b]">
                      / {questions.length}
                    </span>
                  </p>
                </div>
                <div className="border-t border-[#d6d6d6] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
                    Correct
                  </p>
                  <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-[#1d1d1f] tabular-nums">
                    <OdometerStat value={correctCount} />
                  </p>
                </div>
                <div className="border-t border-[#d6d6d6] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                  <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
                    Accuracy
                  </p>
                  <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-[#1d1d1f] tabular-nums">
                    <OdometerStat value={accuracy} suffix="%" />
                  </p>
                </div>
              </div>

              <div className="mt-7 border-t border-[#e6e6e8]">
                {questions.map((question, index) => {
                  const saved = results[question.stepId];
                  const isCorrect = saved?.result.isCorrect === true;
                  return (
                    <div
                      key={question.stepId}
                      className="flex flex-col gap-3 border-b border-[#e6e6e8] py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={[
                            "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                            isCorrect
                              ? "bg-[#1f7a55] text-white"
                              : "bg-[#c81e2a] text-white",
                          ].join(" ")}
                          aria-hidden="true"
                        >
                          {isCorrect ? (
                            <CheckIcon className="h-3 w-3" />
                          ) : (
                            <CloseIcon className="h-3 w-3" />
                          )}
                        </span>
                        <div>
                          <p className="text-[13px] font-medium leading-[1.4] text-[#1d1d1f]">
                            Question {index + 1} · {question.lessonTitle}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-[1.4] text-[#707070]">
                            {question.topicTitle || question.strand}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 pl-9 sm:pl-0">
                        <span
                          className={[
                            "text-[12px] font-semibold leading-none",
                            isCorrect ? "text-[#1f7a55]" : "text-[#c81e2a]",
                          ].join(" ")}
                        >
                          {isCorrect ? "Correct" : "Review"}
                        </span>
                        {question.lessonSlug && (
                          <Link
                            href={`/preview/learn/${subject.slug}/${question.topicSlug}/${question.lessonSlug}`}
                            className="np-link text-[12px]"
                          >
                            Revisit lesson
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={restart} className="np-btn np-btn-primary">
                  Practice again
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
                <Link href={`/preview/learn/${subject.slug}`} className="np-btn np-btn-outline">
                  Subject overview
                </Link>
                <Link href="/preview/dashboard" className="np-btn np-btn-quiet">
                  Dashboard
                </Link>
              </div>
            </div>
          ) : currentQuestion ? (
            <QuestionStep
              key={`${runId}-${currentQuestion.stepId}`}
              stepId={currentQuestion.stepId}
              title={`${subject.name} check`}
              promptMd={currentQuestion.promptMd}
              options={currentQuestion.options}
              onGraded={(payload) => handleGraded(payload, currentQuestion)}
              onContinue={handleContinue}
              continueLabel={
                currentIndex < questions.length - 1 ? "Next question" : "See practice summary"
              }
            />
          ) : null}
        </div>
      </section>

      <aside className="rounded-[28px] border border-[#d6d6d6] bg-[#f5f5f7] p-5 lg:sticky lg:top-[128px]">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="np-kicker np-kicker-bare text-[#707070]">Question map</p>
          <span className="text-[12px] font-medium leading-none text-[#86868b] tabular-nums">
            {finished ? questions.length : currentIndex + 1} / {questions.length}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2.5 rounded-[16px] bg-white px-3 py-3">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold"
            style={{ backgroundColor: tone.soft, color: tone.accent }}
            aria-hidden="true"
          >
            {subject.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold leading-[1.3] text-[#1d1d1f]">
              {subject.name}
            </p>
            <p className="truncate text-[11px] leading-[1.4] text-[#707070]">
              {answeredCount} of {questions.length} checks answered
            </p>
          </div>
        </div>

        <ol className="mt-4 space-y-1">
          {questions.map((question, index) => {
            const saved = results[question.stepId];
            const isCurrent = !finished && index === currentIndex;
            return (
              <li
                key={question.stepId}
                className={[
                  "flex items-center gap-3 rounded-[16px] px-2.5 py-2.5",
                  isCurrent ? "bg-white" : "",
                ].join(" ")}
              >
                <span
                  className={[
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums",
                    isCurrent
                      ? "border-[#1d1d1f] bg-[#1d1d1f] text-white"
                      : saved
                        ? saved.result.isCorrect
                          ? "border-[#1f7a55] bg-[#eff8f4] text-[#1f7a55]"
                          : "border-[#c81e2a] bg-[#fdf2f2] text-[#c81e2a]"
                        : "border-[#d6d6d6] bg-white text-[#707070]",
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {saved ? (
                    saved.result.isCorrect ? (
                      <CheckIcon className="h-3 w-3" />
                    ) : (
                      <CloseIcon className="h-3 w-3" />
                    )
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium leading-[1.35] text-[#1d1d1f]">
                    Question {index + 1}
                  </span>
                  <span className="block truncate text-[11px] leading-[1.35] text-[#707070]">
                    {question.lessonTitle}
                  </span>
                </span>
                {isCurrent && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c81e2a]" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-4 border-t border-[#d6d6d6] px-1 pt-4">
          <p className="text-[12px] leading-[1.55] tracking-[-0.01em] text-[#707070]">
            {state.completedLessons.length > 0
              ? `${state.completedLessons.length} lesson${state.completedLessons.length === 1 ? "" : "s"} marked complete in this browser.`
              : "Every check is graded on the server after you submit."}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] leading-[1.4] text-[#86868b]">
            <CheckCircleIcon className="h-3.5 w-3.5" />
            No answer key sent before submission
          </p>
        </div>
      </aside>
    </div>
  );
}
