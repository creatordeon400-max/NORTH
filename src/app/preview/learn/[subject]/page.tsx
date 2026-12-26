import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/preview/icons";
import { subjectTone } from "@/components/preview/subject-tone";
import { getSubjectOverview } from "@/modules/learning";
import { assertPreviewMode } from "../../preview-mode";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ subject: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  assertPreviewMode();
  const { subject: subjectSlug } = await params;
  const overview = await getSubjectOverview(subjectSlug);
  return { title: overview ? overview.subject.name : "Subject not found" };
}

export default async function PreviewSubjectPage({ params }: PageProps) {
  assertPreviewMode();
  const { subject: subjectSlug } = await params;
  const overview = await getSubjectOverview(subjectSlug);
  if (!overview) notFound();

  const { subject, topics, lessons, questionCount } = overview;
  const tone = subjectTone(subject.colorToken);
  const firstLesson = lessons[0] ?? null;

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-7 sm:pb-12 sm:pt-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[12px] leading-[1.4] text-[#707070]">
          <Link href="/preview/learn" className="rounded-[10px] transition-colors hover:text-[#1d1d1f]">
            Learning hub
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1d1d1f]">{subject.name}</span>
        </nav>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:gap-14">
          <div className="np-rise">
            <p className="np-kicker np-kicker-bare">
              <span
                className="mr-1 inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: tone.accent }}
                aria-hidden="true"
              />
              JAMB subject · {subject.name}
            </p>
            <h1 className="np-heading mt-4">{subject.name}</h1>
            <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              {subject.description || "A NORTH pilot subject."}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[13px] font-medium leading-[1.43] text-[#707070] tabular-nums">
              <span>{topics.length} topic{topics.length === 1 ? "" : "s"}</span>
              <span>{lessons.length} lesson{lessons.length === 1 ? "" : "s"}</span>
              <span>{questionCount} question{questionCount === 1 ? "" : "s"}</span>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {firstLesson?.topicSlug && (
                <Link
                  href={`/preview/learn/${subject.slug}/${firstLesson.topicSlug}/${firstLesson.slug}`}
                  className="np-btn np-btn-primary"
                >
                  Start: {firstLesson.title}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              )}
              {questionCount > 0 && (
                <Link href={`/preview/practice/${subject.slug}`} className="np-btn np-btn-outline">
                  Practice this subject
                </Link>
              )}
            </div>
          </div>

          <div className="np-rise np-delay-1 rounded-[28px] bg-[#f5f5f7] p-6 sm:p-7">
            <p className="np-kicker">Subject snapshot</p>
            <dl className="mt-4 space-y-3">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#d6d6d6] pb-3">
                <dt className="text-[13px] text-[#707070]">Topics</dt>
                <dd className="text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#1d1d1f] tabular-nums">
                  {topics.length}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-[#d6d6d6] pb-3">
                <dt className="text-[13px] text-[#707070]">Published lessons</dt>
                <dd className="text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#1d1d1f] tabular-nums">
                  {lessons.length}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[13px] text-[#707070]">Server-graded checks</dt>
                <dd className="text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#1d1d1f] tabular-nums">
                  {questionCount}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell">
          <p className="np-kicker np-kicker-red">Topics and lessons</p>
          <h2 className="np-subheading mt-3">Study in a clear order.</h2>

          {topics.length === 0 ? (
            <div className="np-card mt-8 px-6 py-12 text-center">
              <p className="text-[17px] font-semibold text-[#1d1d1f]">
                No topics are published for this subject yet.
              </p>
              <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-[#707070]">
                Content is added as the NORTH syllabus is authored and seeded.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5">
              {topics.map((topic, topicIndex) => {
                const topicLessons = lessons.filter((lesson) => lesson.topicId === topic.id);
                return (
                  <section
                    key={topic.id}
                    className={[
                      "np-card p-6 sm:p-8",
                      topicIndex === 0 ? "np-rise" : "np-rise np-delay-1",
                    ].join(" ")}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                      <div>
                        <p className="text-[12px] font-semibold leading-none tracking-[0.08em] text-[#86868b] tabular-nums">
                          Topic {String(topicIndex + 1).padStart(2, "0")}
                        </p>
                        <h3 className="mt-3 text-[24px] font-semibold leading-[1.17] tracking-[-0.015em] text-[#1d1d1f]">
                          {topic.title}
                        </h3>
                        {topic.summary && (
                          <p className="mt-2 max-w-[560px] text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                            {topic.summary}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[12px] font-medium leading-none text-[#707070] tabular-nums">
                        {topicLessons.length} lesson{topicLessons.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    {topicLessons.length === 0 ? (
                      <p className="mt-6 rounded-[20px] bg-[#fafafc] px-5 py-4 text-[14px] leading-[1.5] text-[#707070]">
                        No published lessons in this topic yet.
                      </p>
                    ) : (
                      <div className="mt-6 grid gap-3">
                        {topicLessons.map((lesson) => (
                          <Link
                            key={lesson.id}
                            href={`/preview/learn/${subject.slug}/${topic.slug}/${lesson.slug}`}
                            className="group flex items-center gap-4 rounded-[20px] border border-transparent bg-[#fafafc] px-4 py-4 transition-all duration-200 hover:border-[#d6d6d6] hover:bg-white sm:px-5"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d6d6d6] bg-white text-[#1d1d1f]" aria-hidden="true">
                              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-[#1d1d1f]">
                                {lesson.title}
                              </span>
                              <span className="mt-1 block text-[13px] leading-[1.4] text-[#707070]">
                                {lesson.strand || `Estimated ${lesson.estimatedMinutes} min`}
                              </span>
                            </span>
                            <span className="hidden shrink-0 text-[12px] font-medium text-[#86868b] sm:block">
                              {lesson.estimatedMinutes} min
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          <div className="mt-8">
            <Link href="/preview/learn" className="np-btn np-btn-outline">
              <ArrowLeftIcon className="h-4 w-4" />
              All subjects
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
