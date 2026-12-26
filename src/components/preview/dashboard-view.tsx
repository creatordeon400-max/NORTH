"use client";

import Link from "next/link";
import type { SubjectSummary } from "@/modules/learning";
import { ArrowRightIcon, CheckCircleIcon, SparkIcon } from "@/components/preview/icons";
import {
  countCompletedLessonsForSubject,
  listAttemptsForSubject,
  previewLessonKey,
  summarizePreviewProgress,
  usePreviewState,
} from "@/components/preview/preview-store";
import { getJambCourse } from "@/lib/jamb-courses";
import { subjectTone } from "@/components/preview/subject-tone";
import { OdometerStat } from "@/components/preview/odometer-stat";

type DashboardViewProps = {
  subjects: SubjectSummary[];
};

export function DashboardView({ subjects }: DashboardViewProps) {
  const state = usePreviewState();
  const name = state.profile.name.trim();
  const examYear = state.profile.examYear || "2026";
  const course = getJambCourse(state.profile.course);
  const hasSavedSet = state.setupComplete && state.selectedSubjects.length > 0;
  const selectedSlugs = hasSavedSet
    ? state.selectedSubjects
    : subjects.map((subject) => subject.slug);

  const visibleSubjects = selectedSlugs
    .map((slug) => subjects.find((subject) => subject.slug === slug))
    .filter((subject): subject is SubjectSummary => Boolean(subject));

  const stats = summarizePreviewProgress(state);
  const visibleLessonTotal = visibleSubjects.reduce(
    (total, subject) => total + subject.lessonCount,
    0,
  );
  const completedInSet = visibleSubjects.reduce(
    (total, subject) => total + countCompletedLessonsForSubject(state, subject.slug),
    0,
  );

  const nextSubject =
    visibleSubjects.find((subject) => {
      if (!subject.nextLesson) return false;
      const key = previewLessonKey(
        subject.slug,
        subject.nextLesson.topicSlug,
        subject.nextLesson.slug,
      );
      return !state.completedLessons.includes(key);
    }) ?? visibleSubjects[0];

  const allPilotLessonsComplete =
    visibleSubjects.length > 0 &&
    visibleSubjects.every((subject) => {
      if (!subject.nextLesson) return true;
      const key = previewLessonKey(
        subject.slug,
        subject.nextLesson.topicSlug,
        subject.nextLesson.slug,
      );
      return state.completedLessons.includes(key);
    });

  const subjectNames = visibleSubjects.map((subject) => subject.name).join(", ");

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-10 sm:pb-14 sm:pt-14">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
          <div className="np-rise">
            <p className="np-kicker np-kicker-red">Student dashboard · JAMB {examYear}</p>
            <h1 className="np-heading mt-4 max-w-[620px]">
              {name ? `Welcome back, ${name}.` : "Your study space is ready."}
            </h1>
            <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              {hasSavedSet && subjectNames
                ? `You are preparing ${subjectNames}${course ? ` for ${course.label}` : ""}. Your progress is saved in this browser only.`
                : "Set up your profile and JAMB subject combination, then start learning. Progress is saved in this browser only until accounts are available."}
            </p>

            {state.profile.goal && (
              <p className="mt-5 border-l-2 border-[#c81e2a] pl-3 text-[14px] leading-[1.5] tracking-[-0.016em] text-[#1d1d1f]">
                <span className="font-semibold">Your focus:</span> {state.profile.goal}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {hasSavedSet ? (
                <>
                  <Link href="/preview/learn" className="np-btn np-btn-primary">
                    Open learning hub
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                  <Link href="/preview/onboarding" className="np-btn np-btn-outline">
                    Edit profile
                  </Link>
                  <Link href="/preview/jamb-setup" className="np-link text-[14px]">
                    Change subjects
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/preview/onboarding" className="np-btn np-btn-primary">
                    Set up your profile
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                  <Link href="/preview/learn" className="np-btn np-btn-outline">
                    Explore first
                  </Link>
                </>
              )}
            </div>
          </div>

          <aside className="np-rise np-delay-1 rounded-[28px] bg-[#f5f5f7] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <p className="np-kicker">Next up</p>
              <SparkIcon className="h-4 w-4 text-[#c81e2a]" />
            </div>

            {nextSubject?.nextLesson ? (
              <>
                <p className="mt-4 text-[12px] font-medium leading-none text-[#707070]">
                  {nextSubject.name}
                  {nextSubject.nextLesson.topicTitle
                    ? ` · ${nextSubject.nextLesson.topicTitle}`
                    : ""}
                </p>
                <h2 className="mt-2 text-[24px] font-semibold leading-[1.17] tracking-[-0.012em] text-[#1d1d1f]">
                  {allPilotLessonsComplete
                    ? "Pilot lessons complete"
                    : nextSubject.nextLesson.title}
                </h2>
                <p className="mt-2 text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                  {allPilotLessonsComplete
                    ? "You have marked every available pilot lesson complete in this browser. Keep sharp with a practice run."
                    : "Read the notes, check your understanding and get feedback after you submit."}
                </p>
                {allPilotLessonsComplete ? (
                  <Link
                    href={`/preview/practice/${nextSubject.slug}`}
                    className="np-btn np-btn-ink mt-5 w-full"
                  >
                    Practice {nextSubject.name}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    href={`/preview/learn/${nextSubject.slug}/${nextSubject.nextLesson.topicSlug}/${nextSubject.nextLesson.slug}`}
                    className="np-btn np-btn-ink mt-5 w-full"
                  >
                    {state.completedLessons.length > 0 ? "Continue lesson" : "Start first lesson"}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                )}
              </>
            ) : (
              <>
                <h2 className="mt-4 text-[24px] font-semibold leading-[1.17] tracking-[-0.012em] text-[#1d1d1f]">
                  No lessons published yet
                </h2>
                <p className="mt-2 text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                  Once pilot lessons are available they will appear here as your next step.
                </p>
              </>
            )}
          </aside>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell">
          <div className="np-card grid grid-cols-2 gap-x-6 gap-y-7 p-6 sm:grid-cols-4 sm:gap-0 sm:p-8">
            <div>
              <p className="text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-[#707070]">
                Lessons completed
              </p>
              <p className="mt-2 flex items-baseline gap-1.5 text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#1d1d1f] tabular-nums">
                <OdometerStat value={completedInSet} />
                <span className="text-[14px] font-normal tracking-[-0.016em] text-[#86868b]">
                  / {visibleLessonTotal}
                </span>
              </p>
              <p className="mt-2 text-[12px] leading-[1.4] text-[#86868b]">
                In your current subject set
              </p>
            </div>
            <div className="sm:border-l sm:border-[#e6e6e8] sm:pl-6">
              <p className="text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-[#707070]">
                Questions checked
              </p>
              <p className="mt-2 text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#1d1d1f] tabular-nums">
                <OdometerStat value={stats.answered} />
              </p>
              <p className="mt-2 text-[12px] leading-[1.4] text-[#86868b]">
                Unique checks answered here
              </p>
            </div>
            <div className="border-t border-[#e6e6e8] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <p className="text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-[#707070]">
                Correct answers
              </p>
              <p className="mt-2 text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#1d1d1f] tabular-nums">
                <OdometerStat value={stats.correct} />
              </p>
              <p className="mt-2 text-[12px] leading-[1.4] text-[#86868b]">
                Graded on the server
              </p>
            </div>
            <div className="border-t border-[#e6e6e8] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <p className="text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-[#707070]">
                Accuracy
              </p>
              <p className="mt-2 text-[40px] font-semibold leading-none tracking-[-0.03em] text-[#1d1d1f] tabular-nums">
                <OdometerStat value={stats.accuracy} suffix="%" />
              </p>
              <p className="mt-2 text-[12px] leading-[1.4] text-[#86868b]">
                {stats.accuracy === null ? "Answer a check to begin" : "Of your answered checks"}
              </p>
            </div>
          </div>

          <div className="mt-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="np-kicker np-kicker-red">
                  {hasSavedSet ? "Your JAMB set" : "Pilot subjects"}
                </p>
                <h2 className="np-subheading mt-3">
                  {hasSavedSet ? "Subjects in your preview" : "Explore the available subjects"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link href="/preview/practice" className="np-link text-[14px]">
                  Practice hub
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link href="/preview/learn" className="np-link text-[14px]">
                  All subjects
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {visibleSubjects.length === 0 ? (
              <div className="np-card mt-8 px-6 py-12 text-center">
                <p className="text-[17px] font-semibold text-[#1d1d1f]">
                  No subjects are available in your set.
                </p>
                <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-[1.5] text-[#707070]">
                  Update your subject choices or open the learning hub to see everything
                  available in the pilot.
                </p>
                <Link href="/preview/jamb-setup" className="np-btn np-btn-primary mt-5">
                  Update subject set
                </Link>
              </div>
            ) : (
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {visibleSubjects.map((subject, index) => {
                  const tone = subjectTone(subject.colorToken);
                  const attempts = listAttemptsForSubject(state, subject.slug);
                  const correct = attempts.filter((attempt) => attempt.isCorrect).length;
                  const completed = countCompletedLessonsForSubject(state, subject.slug);
                  const answeredPct =
                    subject.questionCount > 0
                      ? Math.min(100, Math.round((attempts.length / subject.questionCount) * 100))
                      : 0;
                  const started = attempts.length > 0 || completed > 0;
                  return (
                    <article
                      key={subject.slug}
                      className={[
                        "np-card np-card-interactive flex flex-col p-6 sm:p-7",
                        index === 0 ? "np-rise" : index === 1 ? "np-rise np-delay-1" : "np-rise np-delay-2",
                      ].join(" ")}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold"
                          style={{ backgroundColor: tone.soft, color: tone.accent }}
                          aria-hidden="true"
                        >
                          {subject.name.slice(0, 1)}
                        </span>
                        <span className="text-[12px] font-medium leading-none text-[#86868b] tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <h3 className="mt-5 text-[28px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1d1d1f]">
                        {subject.name}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                        {subject.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-medium leading-[1.4] text-[#86868b] tabular-nums">
                        <span>{subject.topicCount} topic{subject.topicCount === 1 ? "" : "s"}</span>
                        <span>{subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"}</span>
                        <span>{subject.questionCount} question{subject.questionCount === 1 ? "" : "s"}</span>
                      </div>

                      <div className="mt-5 rounded-[20px] bg-[#fafafc] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[12px] font-medium leading-[1.33] text-[#1d1d1f]">
                            {started
                              ? `${attempts.length} of ${subject.questionCount} checks answered · ${correct} correct`
                              : "Not started in this browser"}
                          </p>
                          {completed > 0 && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium leading-none text-[#1f7a55]">
                              <CheckCircleIcon className="h-3.5 w-3.5" />
                              Lesson complete
                            </span>
                          )}
                        </div>
                        <div className="np-bar mt-3" aria-hidden="true">
                          <div className="np-bar-fill" style={{ width: `${answeredPct}%` }} />
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e6e8] pt-5">
                        <Link
                          href={`/preview/learn/${subject.slug}`}
                          className="np-btn np-btn-outline np-btn-sm"
                        >
                          Subject overview
                        </Link>
                        <div className="flex items-center gap-4">
                          {subject.questionCount > 0 && (
                            <Link
                              href={`/preview/practice/${subject.slug}`}
                              className="np-link text-[13px]"
                            >
                              Practice
                            </Link>
                          )}
                          {subject.nextLesson && (
                            <Link
                              href={`/preview/learn/${subject.slug}/${subject.nextLesson.topicSlug}/${subject.nextLesson.slug}`}
                              className="np-btn np-btn-ink np-btn-sm"
                            >
                              {started ? "Open lesson" : "Start lesson"}
                              <ArrowRightIcon className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {hasSavedSet && visibleSubjects.length < subjects.length && (
              <p className="mt-6 text-center text-[13px] leading-[1.5] text-[#707070]">
                Showing your chosen set.{" "}
                <Link href="/preview/jamb-setup" className="np-link text-[13px]">
                  Add another subject
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
