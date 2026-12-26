import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/preview/lesson-player";
import { subjectTone } from "@/components/preview/subject-tone";
import { getLessonView } from "@/modules/learning";
import { assertPreviewMode } from "../../../../preview-mode";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ subject: string; topic: string; lesson: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  assertPreviewMode();
  const { subject, topic, lesson } = await params;
  const view = await getLessonView(subject, topic, lesson);
  return { title: view ? view.lesson.title : "Lesson not found" };
}

export default async function PreviewLessonPage({ params }: PageProps) {
  assertPreviewMode();
  const { subject: subjectSlug, topic: topicSlug, lesson: lessonSlug } = await params;
  const view = await getLessonView(subjectSlug, topicSlug, lessonSlug);
  if (!view) notFound();

  const tone = subjectTone(view.subject.colorToken);

  return (
    <div className="bg-white">
      <div className="np-shell pb-5 pt-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-[1.5] text-[#707070]"
        >
          <Link href="/preview/learn" className="rounded-[10px] transition-colors hover:text-[#1d1d1f]">
            Learning hub
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/preview/learn/${view.subject.slug}`}
            className="rounded-[10px] transition-colors hover:text-[#1d1d1f]"
          >
            {view.subject.name}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/preview/learn/${view.subject.slug}/${view.topic.slug}`}
            className="rounded-[10px] transition-colors hover:text-[#1d1d1f]"
          >
            {view.topic.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#1d1d1f]">{view.lesson.title}</span>
        </nav>
      </div>

      <section className="bg-[#f5f5f7] py-6 sm:py-9 lg:py-10">
        <div className="np-shell">
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: tone.accent }}
              aria-hidden="true"
            />
            <p className="text-[13px] font-medium leading-[1.43] tracking-[-0.012em] text-[#1d1d1f]">
              {view.lesson.title}
            </p>
            <span className="text-[12px] text-[#86868b]">·</span>
            <p className="text-[12px] leading-[1.4] text-[#707070]">
              {view.steps.length} steps · {view.lesson.estimatedMinutes} min · Read-only preview
            </p>
          </div>
          <LessonPlayer lesson={view} />
        </div>
      </section>
    </div>
  );
}
