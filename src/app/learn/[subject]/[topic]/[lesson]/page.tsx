import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/learning/lesson-player";
import { getLessonView } from "@/modules/learning";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ subject: string; topic: string; lesson: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { subject, topic, lesson } = await params;
  const view = await getLessonView(subject, topic, lesson);
  return { title: view ? view.lesson.title : "Lesson not found" };
}

export default async function LessonPage({ params }: PageProps) {
  const { subject: subjectSlug, topic: topicSlug, lesson: lessonSlug } = await params;
  const view = await getLessonView(subjectSlug, topicSlug, lessonSlug);
  if (!view) notFound();
  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell pb-5 pt-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-[1.5] text-foreground-muted">
          <Link href="/learn" className="rounded-[10px] transition-colors hover:text-foreground">Learn</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/learn/${view.subject.slug}`} className="rounded-[10px] transition-colors hover:text-foreground">{view.subject.name}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{view.topic.title}</span>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{view.lesson.title}</span>
        </nav>
      </div>
      <section className="bg-surface-muted py-6 sm:py-9 lg:py-10">
        <div className="container-shell">
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 px-1">
            <p className="text-[13px] font-medium leading-[1.43] tracking-[-0.012em] text-foreground">{view.lesson.title}</p>
            <span className="text-[12px] text-foreground-subtle">·</span>
            <p className="text-[12px] leading-[1.4] text-foreground-muted">{view.steps.length} steps · {view.lesson.estimatedMinutes} min</p>
          </div>
          <LessonPlayer lesson={view} />
        </div>
      </section>
    </div>
  );
}