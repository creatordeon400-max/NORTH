import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/preview/icons";
import { subjectTone } from "@/components/preview/subject-tone";
import { listSubjectSummaries } from "@/modules/learning";
import { assertPreviewMode } from "../preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Practice" };

export default async function PreviewPracticeHubPage() {
  assertPreviewMode();
  const subjects = await listSubjectSummaries();
  const practiceSubjects = subjects.filter((subject) => subject.questionCount > 0);

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-10 sm:pb-12 sm:pt-14">
        <p className="np-kicker np-kicker-red">Practice hub</p>
        <h1 className="np-heading mt-4 max-w-[620px]">Practice with purpose.</h1>
        <p className="mt-4 max-w-[640px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
          Short, server-graded checks drawn from the pilot lessons. Pick a subject, answer
          one check at a time, and read the explanation before moving on.
        </p>
      </section>

      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="np-kicker np-kicker-red">Available sets</p>
              <h2 className="np-subheading mt-3">Choose a subject to check.</h2>
            </div>
            <p className="text-[12px] leading-[1.5] text-[#707070]">
              Answer keys never reach the browser before you submit.
            </p>
          </div>

          {practiceSubjects.length === 0 ? (
            <div className="mt-8 rounded-[28px] bg-white px-6 py-14 text-center">
              <p className="text-[17px] font-semibold text-[#1d1d1f]">
                No practice questions are published yet.
              </p>
              <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-[#707070]">
                Once seeded questions are available, subject practice sets will appear here.
              </p>
              <Link href="/preview/learn" className="np-btn np-btn-outline mt-6">
                Open learning hub
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {practiceSubjects.map((subject, index) => {
                const tone = subjectTone(subject.colorToken);
                return (
                  <Link
                    key={subject.slug}
                    href={`/preview/practice/${subject.slug}`}
                    className={[
                      "np-card np-card-interactive group flex flex-col p-6 sm:p-8",
                      index === 0 ? "np-rise" : index === 1 ? "np-rise np-delay-1" : "np-rise np-delay-2",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold"
                        style={{ backgroundColor: tone.soft, color: tone.accent }}
                        aria-hidden="true"
                      >
                        {subject.name.slice(0, 1)}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6d6d6] text-[#1d1d1f] transition-colors duration-200 group-hover:border-[#1d1d1f] group-hover:bg-[#1d1d1f] group-hover:text-white">
                        <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                    <h3 className="mt-6 text-[28px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1d1d1f]">
                      {subject.name}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                      {subject.description}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t border-[#e6e6e8] pt-5 text-[12px] font-medium leading-[1.4] text-[#707070] tabular-nums">
                      <span>
                        {subject.questionCount} server-graded check
                        {subject.questionCount === 1 ? "" : "s"}
                      </span>
                      <span>
                        {subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
