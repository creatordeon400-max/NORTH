import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeSession } from "@/components/learning/practice-session";
import { getSubjectPractice } from "@/modules/learning";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ subject: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { subject } = await params;
  const practice = await getSubjectPractice(subject);
  return { title: practice ? `${practice.subject.name} practice` : "Practice not found" };
}

export default async function PracticeSubjectPage({ params }: PageProps) {
  const { subject } = await params;
  const practice = await getSubjectPractice(subject);
  if (!practice) notFound();
  return (
    <div className="min-h-screen bg-background">
      <section className="container-shell pb-8 pt-6 sm:pb-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[12px] leading-[1.5] text-foreground-muted">
          <Link href="/practice" className="rounded-[10px] transition-colors hover:text-foreground">Practice</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{practice.subject.name}</span>
        </nav>
        <div className="mt-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="np-kicker np-kicker-red">Exam Centre · Practice</p>
            <h1 className="np-heading mt-3">{practice.subject.name} practice</h1>
            <p className="mt-3 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-foreground-muted">
              Work through each check one at a time. Answers are graded on the server with explanations — no answer key is sent to the browser before you submit.
            </p>
          </div>
          <Link href={`/learn/${practice.subject.slug}`} className="inline-flex shrink-0 self-start items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted lg:self-auto">Open lessons</Link>
        </div>
      </section>
      <section className="bg-surface-muted py-6 sm:py-9 lg:py-10">
        <div className="container-shell">
          <PracticeSession subject={practice.subject} lessonCount={practice.lessonCount} questions={practice.questions} />
        </div>
      </section>
    </div>
  );
}
