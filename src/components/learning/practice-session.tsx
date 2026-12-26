"use client";

import { useState } from "react";
import Link from "next/link";
import type { PracticeQuestion, SubjectPractice } from "@/modules/learning";
import { ArrowRightIcon, CheckCircleIcon, CheckIcon, CloseIcon } from "@/components/preview/icons";
import { recordAttempt, useStudentState } from "@/lib/student-store";
import { QuestionStep, type GradedAnswer } from "@/components/learning/question-step";
import { OdometerStat } from "@/components/preview/odometer-stat";
import { subjectTone } from "@/components/preview/subject-tone";

type Props = { subject: SubjectPractice["subject"]; lessonCount: number; questions: PracticeQuestion[]; learnBase?: string };
type SavedResult = { selectedOptionId: string; result: GradedAnswer };
function scrollTop() { if (typeof window === "undefined") return; window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }

export function PracticeSession({ subject, lessonCount, questions, learnBase = "/learn" }: Props) {
  const state = useStudentState();
  const tone = subjectTone(subject.colorToken);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<string, SavedResult>>({});
  const [finished, setFinished] = useState(false);
  const [runId, setRunId] = useState(0);
  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.result.isCorrect).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : null;
  const currentQuestion = questions[Math.min(currentIndex, Math.max(questions.length - 1, 0))];

  function handleGraded(payload: { stepId: string; selectedOptionId: string; result: GradedAnswer }, question: PracticeQuestion) {
    setResults((cur) => ({ ...cur, [payload.stepId]: { selectedOptionId: payload.selectedOptionId, result: payload.result } }));
    recordAttempt({ stepId: payload.stepId, questionId: question.questionId, selectedOptionId: payload.selectedOptionId, correctOptionId: payload.result.correctOptionId, isCorrect: payload.result.isCorrect, subjectSlug: subject.slug, topicSlug: question.topicSlug, lessonSlug: question.lessonSlug, lessonTitle: question.lessonTitle });
  }
  function handleContinue() { if (currentIndex < questions.length - 1) setCurrentIndex((i) => i + 1); else setFinished(true); scrollTop(); }
  function restart() { setResults({}); setCurrentIndex(0); setFinished(false); setRunId((n) => n + 1); scrollTop(); }

  if (questions.length === 0) {
    return (<div className="surface-card mx-auto max-w-[760px] px-6 py-14 text-center"><p className="text-[17px] font-semibold text-foreground">No practice questions are published for {subject.name} yet.</p><p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-foreground-muted">Try another subject or return to the learning hub.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/practice" className="np-btn np-btn-outline">Practice hub</Link><Link href={`${learnBase}/${subject.slug}`} className="np-btn np-btn-primary">Open {subject.name}</Link></div></div>);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <section className="surface-card min-w-0 p-6 sm:p-8 lg:p-10" aria-label={`${subject.name} practice`}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="np-kicker np-kicker-red">Practice · {subject.name}</p>
            <p className="mt-2 text-[13px] leading-[1.43] text-foreground-muted">{lessonCount} lesson{lessonCount === 1 ? "" : "s"} · {questions.length} server-graded check{questions.length === 1 ? "" : "s"}</p>
          </div>
          <span className="text-[12px] font-medium leading-none text-foreground-muted tabular-nums">{finished ? "Complete" : `Question ${currentIndex + 1} of ${questions.length}`}</span>
        </div>
        <div className="np-segment-track mt-5" aria-hidden="true">
          {questions.map((q, i) => (<span key={q.stepId} className="np-segment" data-filled={finished || i < currentIndex || Boolean(results[q.stepId]) ? "true" : "false"} />))}
        </div>
        <div className="mt-8">
          {finished ? (
            <div className="np-pop">
              <p className="np-kicker np-kicker-red">Session summary</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-[40px]">Practice complete.</h2>
              <p className="mt-4 max-w-[600px] text-[17px] leading-[1.47] tracking-[-0.022em] text-foreground-muted">Answers were graded on the server. This summary is saved in this browser only.</p>
              <div className="mt-7 grid gap-3 rounded-[20px] bg-surface-muted p-5 sm:grid-cols-3 sm:p-6">
                <div><p className="text-[12px] font-medium leading-[1.33] text-foreground-muted">Checks answered</p><p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-foreground tabular-nums"><OdometerStat value={answeredCount} /><span className="ml-1 text-[14px] font-normal text-foreground-subtle">/ {questions.length}</span></p></div>
                <div className="border-t border-border pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"><p className="text-[12px] font-medium leading-[1.33] text-foreground-muted">Correct</p><p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-foreground tabular-nums"><OdometerStat value={correctCount} /></p></div>
                <div className="border-t border-border pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"><p className="text-[12px] font-medium leading-[1.33] text-foreground-muted">Accuracy</p><p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-foreground tabular-nums"><OdometerStat value={accuracy} suffix="%" /></p></div>
              </div>
              <div className="mt-7 border-t border-border">
                {questions.map((question, index) => {
                  const saved = results[question.stepId]; const isCorrect = saved?.result.isCorrect === true;
                  return (
                    <div key={question.stepId} className="flex flex-col gap-3 border-b border-border py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className={["mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full", isCorrect ? "bg-[#1f7a55] text-white" : "bg-north-red text-white"].join(" ")} aria-hidden="true">{isCorrect ? <CheckIcon className="h-3 w-3" /> : <CloseIcon className="h-3 w-3" />}</span>
                        <div><p className="text-[13px] font-medium leading-[1.4] text-foreground">Question {index + 1} · {question.lessonTitle}</p><p className="mt-0.5 text-[12px] leading-[1.4] text-foreground-muted">{question.topicTitle || question.strand}</p></div>
                      </div>
                      <div className="flex items-center gap-4 pl-9 sm:pl-0">
                        <span className={["text-[12px] font-semibold leading-none", isCorrect ? "text-[#1f7a55]" : "text-north-red"].join(" ")}>{isCorrect ? "Correct" : "Review"}</span>
                        {question.lessonSlug && <Link href={`${learnBase}/${subject.slug}/${question.topicSlug}/${question.lessonSlug}`} className="np-link text-[12px]">Revisit lesson</Link>}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={restart} className="np-btn np-btn-primary">Practice again<ArrowRightIcon className="h-4 w-4" /></button>
                <Link href={`${learnBase}/${subject.slug}`} className="np-btn np-btn-outline">Subject overview</Link>
                <Link href="/dashboard" className="np-btn np-btn-quiet">Dashboard</Link>
              </div>
            </div>
          ) : currentQuestion ? (
            <QuestionStep key={`${runId}-${currentQuestion.stepId}`} stepId={currentQuestion.stepId} title={`${subject.name} check`} promptMd={currentQuestion.promptMd} options={currentQuestion.options} onGraded={(p) => handleGraded(p, currentQuestion)} onContinue={handleContinue} continueLabel={currentIndex < questions.length - 1 ? "Next question" : "See practice summary"} />
          ) : null}
        </div>
      </section>
      <aside className="rounded-[28px] border border-border bg-surface-muted p-5 lg:sticky lg:top-[128px]">
        <div className="flex items-center justify-between gap-3 px-1"><p className="np-kicker np-kicker-bare text-foreground-muted">Question map</p><span className="text-[12px] font-medium leading-none text-foreground-subtle tabular-nums">{finished ? questions.length : currentIndex + 1} / {questions.length}</span></div>
        <div className="mt-3 flex items-center gap-2.5 rounded-[16px] bg-white px-3 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold" style={{ backgroundColor: tone.soft, color: tone.accent }} aria-hidden="true">{subject.name.slice(0, 1)}</span>
          <div className="min-w-0"><p className="truncate text-[13px] font-semibold leading-[1.3] text-foreground">{subject.name}</p><p className="truncate text-[11px] leading-[1.4] text-foreground-muted">{answeredCount} of {questions.length} checks answered</p></div>
        </div>
        <ol className="mt-4 space-y-1">
          {questions.map((question, index) => {
            const saved = results[question.stepId]; const isCurrent = !finished && index === currentIndex;
            return (<li key={question.stepId} className={["flex items-center gap-3 rounded-[16px] px-2.5 py-2.5", isCurrent ? "bg-white" : ""].join(" ")}><span className={["flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums", isCurrent ? "border-ink bg-ink text-white" : saved ? (saved.result.isCorrect ? "border-[#1f7a55] bg-[#eff8f4] text-[#1f7a55]" : "border-north-red bg-[#fdf2f2] text-north-red") : "border-border bg-white text-foreground-muted"].join(" ")} aria-hidden="true">{saved ? (saved.result.isCorrect ? <CheckIcon className="h-3 w-3" /> : <CloseIcon className="h-3 w-3" />) : index + 1}</span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium leading-[1.35] text-foreground">Question {index + 1}</span><span className="block truncate text-[11px] leading-[1.35] text-foreground-muted">{question.lessonTitle}</span></span>{isCurrent && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-north-red" aria-hidden="true" />}</li>);
          })}
        </ol>
        <div className="mt-4 border-t border-border px-1 pt-4"><p className="text-[12px] leading-[1.55] tracking-[-0.01em] text-foreground-muted">{state.completedLessons.length > 0 ? `${state.completedLessons.length} lesson${state.completedLessons.length === 1 ? "" : "s"} marked complete in this browser.` : "Every check is graded on the server after you submit."}</p><p className="mt-2 inline-flex items-center gap-1.5 text-[11px] leading-[1.4] text-foreground-subtle"><CheckCircleIcon className="h-3.5 w-3.5" />No answer key sent before submission</p></div>
      </aside>
    </div>
  );
}
