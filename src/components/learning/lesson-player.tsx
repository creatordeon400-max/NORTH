"use client";

import { useState } from "react";
import Link from "next/link";
import type { LessonStepView, LessonView } from "@/modules/learning";
import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon, CheckIcon, CloseIcon } from "@/components/preview/icons";
import { lessonKey, markLessonComplete, recordAttempt, useStudentState } from "@/lib/student-store";
import { QuestionStep, type GradedAnswer } from "@/components/learning/question-step";
import { OdometerStat } from "@/components/preview/odometer-stat";
import { RichText } from "@/components/preview/rich-text";

type Props = { lesson: LessonView; basePath?: string };
type SavedAnswer = { selectedOptionId: string; result: GradedAnswer };
function scrollTop() { if (typeof window === "undefined") return; window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }

export function LessonPlayer({ lesson, basePath = "/learn" }: Props) {
  const { subject, topic, lesson: lessonMeta, steps } = lesson;
  const state = useStudentState();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, SavedAnswer>>({});
  const lKey = lessonKey(subject.slug, topic.slug, lessonMeta.slug);
  const isCompleted = state.completedLessons.includes(lKey);
  const questionCount = steps.filter((s) => s.kind === "question").length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.result.isCorrect).length;
  if (steps.length === 0) {
    return (<div className="surface-card mx-auto max-w-[760px] px-6 py-14 text-center"><p className="text-[17px] font-semibold text-foreground">This lesson has no published steps yet.</p><Link href={`${basePath}/${subject.slug}`} className="btn-secondary mt-6 inline-flex">Back to {subject.name}</Link></div>);
  }
  const safeIndex = Math.min(Math.max(currentIndex, 0), steps.length - 1);
  const currentStep = steps[safeIndex];
  const nextStep: LessonStepView | undefined = steps[safeIndex + 1];
  const nextLabel = nextStep?.kind === "question" ? "Check your understanding" : nextStep?.kind === "summary" ? "View lesson summary" : "Continue";
  function goToStep(index: number) { setCurrentIndex(Math.min(Math.max(index, 0), steps.length - 1)); scrollTop(); }
  function handleGraded(payload: { stepId: string; selectedOptionId: string; result: GradedAnswer }, questionId: string) {
    setAnswers((cur) => ({ ...cur, [payload.stepId]: { selectedOptionId: payload.selectedOptionId, result: payload.result } }));
    recordAttempt({ stepId: payload.stepId, questionId, selectedOptionId: payload.selectedOptionId, correctOptionId: payload.result.correctOptionId, isCorrect: payload.result.isCorrect, subjectSlug: subject.slug, topicSlug: topic.slug, lessonSlug: lessonMeta.slug, lessonTitle: lessonMeta.title });
  }
  const subjectHref = `${basePath}/${subject.slug}`;
  const practiceHref = `/practice/${subject.slug}`;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <section className="surface-card min-w-0 p-6 sm:p-8 lg:p-10" aria-label={`Lesson: ${lessonMeta.title}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="north-micro text-foreground-subtle">{subject.name} · {topic.title}</p>
            <p className="mt-1 text-[13px] leading-[1.4] text-foreground-muted">{lessonMeta.strand || `Estimated ${lessonMeta.estimatedMinutes} min`}</p>
          </div>
          <span className="text-[12px] font-medium leading-none text-foreground-muted tabular-nums">Step {safeIndex + 1} of {steps.length}</span>
        </div>
        <div className="np-segment-track mt-5" aria-hidden="true">
          {steps.map((step, index) => (<span key={step.id} className="np-segment" data-filled={index <= safeIndex ? "true" : "false"} />))}
        </div>
        <div className="mt-8">
          {currentStep.kind === "question" && currentStep.question ? (
            <QuestionStep key={currentStep.id} stepId={currentStep.id} title={currentStep.title} promptMd={currentStep.question.promptMd} options={currentStep.question.options} initialAnswer={answers[currentStep.id]} onGraded={(p) => handleGraded(p, currentStep.question?.id ?? "")} onContinue={safeIndex < steps.length - 1 ? () => goToStep(safeIndex + 1) : undefined} continueLabel={nextLabel} />
          ) : currentStep.kind === "summary" ? (
            <div className="np-pop">
              <p className="np-kicker np-kicker-red">Lesson summary</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-[40px]">You&apos;ve reached the end of {lessonMeta.title}.</h2>
              <p className="mt-4 max-w-[600px] text-[17px] leading-[1.47] tracking-[-0.022em] text-foreground-muted">Review your run, mark the lesson complete, then keep it warm with practice.</p>
              <div className="mt-7 grid gap-3 rounded-[20px] bg-surface-muted p-5 sm:grid-cols-3 sm:p-6">
                <div><p className="text-[12px] font-medium leading-[1.33] text-foreground-muted">Checks answered</p><p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-foreground tabular-nums"><OdometerStat value={answeredCount} /><span className="ml-1 text-[14px] font-normal text-foreground-subtle">/ {questionCount}</span></p></div>
                <div className="border-t border-border pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"><p className="text-[12px] font-medium leading-[1.33] text-foreground-muted">Correct in this run</p><p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.025em] text-foreground tabular-nums"><OdometerStat value={correctCount} /></p></div>
                <div className="border-t border-border pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"><p className="text-[12px] font-medium leading-[1.33] text-foreground-muted">Progress</p><p className="mt-2 text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-foreground">{isCompleted ? "Completed" : "Not marked yet"}</p></div>
              </div>
              {!isCompleted ? (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
                  <button type="button" onClick={() => markLessonComplete(lKey)} className="np-btn np-btn-primary"><CheckIcon className="h-4 w-4" />Mark lesson complete</button>
                  <Link href={practiceHref} className="np-btn np-btn-outline">Practice {subject.name}</Link>
                  <Link href={subjectHref} className="np-btn np-btn-quiet">Subject overview</Link>
                </div>
              ) : (
                <>
                  <p role="status" className="np-pop mt-6 inline-flex items-center gap-2 rounded-full border border-[#b9dacb] bg-[#eff8f4] px-4 py-2 text-[13px] font-medium leading-none text-[#175c40]"><CheckCircleIcon className="h-4 w-4" />Lesson saved to this browser</p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Link href={practiceHref} className="np-btn np-btn-ink">Practice {subject.name}<ArrowRightIcon className="h-4 w-4" /></Link>
                    <Link href={subjectHref} className="np-btn np-btn-outline">Subject overview</Link>
                    <Link href="/dashboard" className="np-btn np-btn-quiet">Back to dashboard</Link>
                  </div>
                </>
              )}
              <p className="mt-5 text-[12px] leading-[1.5] text-foreground-subtle">Completion is saved in this browser only (no account progress row yet).</p>
            </div>
          ) : (
            <article>
              <p className="np-kicker np-kicker-red">Lesson note</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-[40px]">{currentStep.title}</h2>
              <div className="np-prose mt-5 max-w-[640px] sm:text-[19px] sm:leading-[1.6]">{currentStep.bodyMd ? <RichText text={currentStep.bodyMd} /> : <span className="text-foreground-muted">This step has no body text. Continue to the next step.</span>}</div>
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                {safeIndex > 0 ? (<button type="button" onClick={() => goToStep(safeIndex - 1)} className="np-btn np-btn-quiet"><ArrowLeftIcon className="h-4 w-4" />Previous</button>) : (<Link href={subjectHref} className="np-btn np-btn-quiet"><ArrowLeftIcon className="h-4 w-4" />Subject overview</Link>)}
                {safeIndex < steps.length - 1 && (<button type="button" onClick={() => goToStep(safeIndex + 1)} className="np-btn np-btn-primary">{nextLabel}<ArrowRightIcon className="h-4 w-4" /></button>)}
              </div>
            </article>
          )}
        </div>
      </section>
      <aside className="rounded-[28px] border border-border bg-surface-muted p-5 lg:sticky lg:top-[128px]">
        <div className="flex items-center justify-between gap-3 px-1"><p className="np-kicker np-kicker-bare text-foreground-muted">Lesson map</p><span className="text-[12px] font-medium leading-none text-foreground-subtle tabular-nums">{safeIndex + 1} / {steps.length}</span></div>
        <ol className="mt-4 space-y-1">
          {steps.map((step, index) => {
            const saved = answers[step.id]?.result; const isCurrent = index === safeIndex;
            return (<li key={step.id}><button type="button" onClick={() => goToStep(index)} aria-current={isCurrent ? "step" : undefined} className={["flex w-full items-center gap-3 rounded-[16px] px-2.5 py-2.5 text-left transition-colors duration-150", isCurrent ? "bg-white" : "hover:bg-white/60"].join(" ")}><span className={["flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tabular-nums", isCurrent ? "border-ink bg-ink text-white" : saved ? (saved.isCorrect ? "border-[#1f7a55] bg-[#eff8f4] text-[#1f7a55]" : "border-north-red bg-[#fdf2f2] text-north-red") : "border-border bg-white text-foreground-muted"].join(" ")} aria-hidden="true">{saved ? (saved.isCorrect ? <CheckIcon className="h-3 w-3" /> : <CloseIcon className="h-3 w-3" />) : index + 1}</span><span className="min-w-0 flex-1 truncate text-[13px] font-medium leading-[1.4] tracking-[-0.012em] text-foreground">{step.title}</span>{isCurrent && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-north-red" aria-hidden="true" />}</button></li>);
          })}
        </ol>
        <div className="mt-4 border-t border-border px-1 pt-4"><p className="text-[12px] leading-[1.55] tracking-[-0.01em] text-foreground-muted">Your place and answers stay in this browser. Nothing is written to the database yet.</p></div>
      </aside>
    </div>
  );
}
