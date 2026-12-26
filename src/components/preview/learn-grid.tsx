"use client";

import Link from "next/link";
import type { SubjectSummary } from "@/modules/learning";
import { ArrowRightIcon } from "@/components/preview/icons";
import {
  countCompletedLessonsForSubject,
  listAttemptsForSubject,
  usePreviewState,
} from "@/components/preview/preview-store";
import { subjectTone } from "@/components/preview/subject-tone";

type LearnGridProps = {
  subjects: SubjectSummary[];
};

export function LearnGrid({ subjects }: LearnGridProps) {
  const state = usePreviewState();

  if (subjects.length === 0) {
    return (
      <div className="rounded-[28px] bg-white px-6 py-14 text-center">
        <p className="text-[17px] font-semibold text-[#1d1d1f]">
          No subjects are available in this preview yet.
        </p>
        <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-[#707070]">
          Subjects and lessons are served directly from the seeded database. Once content is
          seeded, it will appear here.
        </p>
        <Link href="/preview" className="np-btn np-btn-outline mt-6">
          Back to welcome
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {subjects.map((subject, index) => {
        const tone = subjectTone(subject.colorToken);
        const completed = countCompletedLessonsForSubject(state, subject.slug);
        const attempts = listAttemptsForSubject(state, subject.slug);
        const inSet = !state.setupComplete || state.selectedSubjects.includes(subject.slug);

        return (
          <Link
            key={subject.slug}
            href={`/preview/learn/${subject.slug}`}
            className={[
              "np-card np-card-interactive group flex min-h-[320px] flex-col p-6 sm:p-8",
              index === 0 ? "np-rise" : index === 1 ? "np-rise np-delay-1" : index === 2 ? "np-rise np-delay-2" : "np-rise np-delay-3",
            ].join(" ")}
            aria-label={`Open ${subject.name}`}
          >
            <div className="flex items-start justify-between gap-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold"
                style={{ backgroundColor: tone.soft, color: tone.accent }}
                aria-hidden="true"
              >
                {subject.name.slice(0, 1)}
              </span>
              <div className="text-right">
                <span className="block text-[12px] font-medium leading-none text-[#86868b] tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-1.5 block text-[11px] font-medium leading-none text-[#707070]">
                  {state.setupComplete
                    ? inSet
                      ? "In your JAMB set"
                      : "Outside your JAMB set"
                    : "Pilot subject"}
                </span>
              </div>
            </div>

            <h2 className="mt-6 text-[28px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1d1d1f]">
              {subject.name}
            </h2>
            <p className="mt-2 max-w-[460px] text-[15px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
              {subject.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[12px] font-medium leading-[1.4] text-[#707070] tabular-nums">
              <span>
                {subject.topicCount} topic{subject.topicCount === 1 ? "" : "s"}
              </span>
              <span>
                {subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"}
              </span>
              <span>
                {subject.questionCount} question{subject.questionCount === 1 ? "" : "s"}
              </span>
            </div>

            {(completed > 0 || attempts.length > 0) && (
              <p className="mt-4 inline-flex items-center gap-2 text-[12px] font-medium leading-[1.4] text-[#1f7a55]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1f7a55]" aria-hidden="true" />
                {completed > 0
                  ? `${completed} lesson${completed === 1 ? "" : "s"} completed in this browser`
                  : `${attempts.length} check${attempts.length === 1 ? "" : "s"} answered in this browser`}
              </p>
            )}

            <div className="mt-auto flex items-center justify-between gap-4 border-t border-[#e6e6e8] pt-5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#86868b]">
                  Available now
                </p>
                <p className="mt-1 truncate text-[14px] font-semibold leading-[1.43] tracking-[-0.016em] text-[#1d1d1f]">
                  {subject.nextLesson?.title ?? "Content being authored"}
                </p>
              </div>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d6d6d6] text-[#1d1d1f] transition-colors duration-200 group-hover:border-[#1d1d1f] group-hover:bg-[#1d1d1f] group-hover:text-white"
                aria-hidden="true"
              >
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
