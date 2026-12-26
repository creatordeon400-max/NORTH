import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/preview/icons";
import { subjectTone } from "@/components/preview/subject-tone";
import { getTopicOverview } from "@/modules/learning";
import { assertPreviewMode } from "../../../preview-mode";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ subject: string; topic: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  assertPreviewMode();
  const { subject, topic } = await params;
  const overview = await getTopicOverview(subject, topic);
  return { title: overview ? overview.topic.title : "Topic not found" };
}

export default async function PreviewTopicPage({ params }: PageProps) {
  assertPreviewMode();
  const { subject: subjectSlug, topic: topicSlug } = await params;
  const overview = await getTopicOverview(subjectSlug, topicSlug);
  if (!overview) notFound();

  const { subject, topic, lessons } = overview;
  const tone = subjectTone(subject.colorToken);

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-7 sm:pb-12 sm:pt-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[12px] leading-[1.4] text-[#707070]">
          <Link href="/preview/learn" className="rounded-[10px] transition-colors hover:text-[#1d1d1f]">
            Learning hub
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/preview/learn/${subject.slug}`}
            className="rounded-[10px] transition-colors hover:text-[#1d1d1f]"
          >
            {subject.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1d1d1f]">{topic.title}</span>
        </nav>

        <div className="np-rise mt-8 max-w-[760px]">
          <p className="np-kicker np-kicker-bare">
            <span
              className="mr-1 inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: tone.accent }}
              aria-hidden="true"
            />
            {subject.name} · Topic
          </p>
          <h1 className="np-heading mt-4">{topic.title}</h1>
          <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
            {topic.summary ||
              `Work through the published lessons in ${topic.title}, then check your understanding with server-graded practice.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-[13px] font-medium leading-[1.43] text-[#707070] tabular-nums">
              {lessons.length} lesson{lessons.length === 1 ? "" : "s"} in this topic
            </span>
            <Link href={`/preview/practice/${subject.slug}`} className="np-link text-[14px]">
              Practise {subject.name}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell">
          <p className="np-kicker np-kicker-red">Lessons</p>
          <h2 className="np-subheading mt-3">Pick up the thread.</h2>

          {lessons.length === 0 ? (
            <div className="np-card mt-8 px-6 py-12 text-center">
              <p className="text-[17px] font-semibold text-[#1d1d1f]">
                No lessons are published in this topic yet.
              </p>
              <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-[#707070]">
                Return to the subject overview to see the topics that are ready now.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5">
              {lessons.map((lesson, index) => (
                <Link
                  key={lesson.id}
                  href={`/preview/learn/${subject.slug}/${topic.slug}/${lesson.slug}`}
                  className={[
                    "np-card np-card-interactive group flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8",
                    index === 0 ? "np-rise" : "np-rise np-delay-1",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d6d6d6] text-[12px] font-semibold text-[#707070] tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-[24px] font-semibold leading-[1.17] tracking-[-0.015em] text-[#1d1d1f]">
                        {lesson.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                        {lesson.strand || "NORTH pilot lesson"}
                      </p>
                      {lesson.summary && (
                        <p className="mt-2 max-w-[600px] text-[14px] leading-[1.5] text-[#707070]">
                          {lesson.summary}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4 pl-14 sm:pl-0">
                    <span className="text-[12px] font-medium text-[#86868b] tabular-nums">
                      {lesson.estimatedMinutes} min
                    </span>
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6d6d6] text-[#1d1d1f] transition-colors duration-200 group-hover:border-[#1d1d1f] group-hover:bg-[#1d1d1f] group-hover:text-white"
                      aria-hidden="true"
                    >
                      <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/preview/learn/${subject.slug}`} className="np-btn np-btn-outline">
              <ArrowLeftIcon className="h-4 w-4" />
              Back to {subject.name}
            </Link>
            <Link href="/preview/learn" className="np-btn np-btn-quiet">
              Learning hub
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
