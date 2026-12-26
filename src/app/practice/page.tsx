import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { listSubjectSummaries } from "@/modules/learning";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Practice & Exam Centre" };

export default async function PracticeHubPage() {
  const subjects = await listSubjectSummaries();
  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-8 sm:py-10">
        <p className="eyebrow">Exam Centre</p>
        <h1 className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-foreground">Practice with honest feedback.</h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-foreground-muted">
          Server-graded practice from the seeded NORTH question bank. Pick a subject, answer one check at a time, and see the explanation after every submission. No answer key is sent before you answer.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {subjects.map((subject) => (
            <Link key={subject.slug} href={`/practice/${subject.slug}`} className="surface-card surface-card-hover group p-6">
              <p className="north-micro text-north-red">Practice</p>
              <h3 className="mt-3 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">{subject.name}</h3>
              <p className="mt-2 text-sm leading-7 text-foreground-muted">{subject.description}</p>
              <p className="mt-4 text-[11px] font-semibold tabular-nums text-foreground-subtle">{subject.questionCount} question{subject.questionCount === 1 ? "" : "s"} &middot; {subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"}</p>
              <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-north-red">Start practice <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">&rarr;</span></p>
            </Link>
          ))}
        </div>
        <div className="mt-10 rounded-[2rem] border border-border bg-paper/60 p-6 sm:p-8">
          <p className="text-sm font-semibold text-foreground">How grading works</p>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-foreground-muted">Each check is a real server action against the seeded question record. The correct answer and explanation are returned only after you submit. Progress is stored locally in this browser (server-side attempt persistence requires a signed-in account).</p>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
