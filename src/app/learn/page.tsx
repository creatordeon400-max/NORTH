import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { listSubjectSummaries } from "@/modules/learning";

export const dynamic = "force-dynamic";

const EXAM_FOCUS = ["JAMB", "WAEC", "NECO"] as const;

export default async function LearnHubPage() {
  const subjects = await listSubjectSummaries();
  const featured = subjects.find((subject) => subject.nextLesson) ?? null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-8 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/dashboard" className="group inline-flex items-center gap-2 text-sm font-medium text-foreground-muted transition-colors hover:text-north-red">
            <svg className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back to dashboard
          </Link>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-foreground-muted uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-north-red" aria-hidden="true" />
            Demo learning paths
          </span>
        </div>

        <section className="mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div>
            <p className="eyebrow">The learning hub</p>
            <h1 className="display-hero mt-5 text-foreground">
              Choose what to
              <br />
              <span className="text-gradient">master next.</span>
            </h1>
            <p className="lead mt-5 max-w-xl">
              Every subject is broken into clear lessons, quick practice, and smart review.
              Pick a path and take the next meaningful step.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {EXAM_FOCUS.map((exam) => (
                <span key={exam} className="rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-foreground">
                  {exam}
                </span>
              ))}
              <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-foreground-muted">
                Curriculum-aligned
              </span>
            </div>
          </div>

          <div className="surface-card relative overflow-hidden p-6 sm:p-7">
            <div className="north-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative">
              <div>
                <p className="north-micro text-foreground-subtle">Continue where you left off</p>
                <p className="mt-3 font-serif text-2xl font-bold leading-tight tracking-[-0.02em] text-foreground">
                  {featured?.nextLesson ? featured.nextLesson.title : "Choose a subject below"}
                </p>
                <p className="mt-2 text-sm text-foreground-muted">
                  {featured ? featured.name : "No subjects"}
                </p>
              </div>
              <div className="mt-6 rounded-2xl bg-paper px-4 py-4">
                <p className="text-xs leading-6 text-foreground-muted">
                  <span className="font-semibold text-foreground">What you&apos;ll do:</span> learn the idea, answer a few questions, and get instant feedback.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="paths" className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Subjects</p>
              <h2 className="mt-4 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">Your learning paths.</h2>
            </div>
          </div>

          {subjects.length === 0 ? (
            <div className="surface-card mt-6 p-8 text-center">
              <p className="font-serif text-xl font-bold tracking-[-0.02em] text-foreground">
                No subjects are available yet.
              </p>
              <p className="mt-2 text-sm text-foreground-muted">
                Published subjects will appear here as the syllabus is seeded.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {subjects.map((subject) => (
                <Link key={subject.slug} href={`/learn/${subject.slug}`} className="surface-card surface-card-hover group flex flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">{subject.name}</h3>
                      <p className="mt-1 text-sm leading-6 text-foreground-muted">{subject.description}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold tabular-nums text-foreground-muted">
                      {subject.topicCount} topic{subject.topicCount === 1 ? "" : "s"} · {subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"} · {subject.questionCount} question{subject.questionCount === 1 ? "" : "s"}
                    </span>
                  </div>

                  <p className="mt-5 text-[11px] font-semibold tracking-[0.12em] text-foreground-subtle uppercase">
                    {subject.nextLesson ? "Next lesson" : "No next lesson"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {subject.nextLesson ? subject.nextLesson.title : "No published lessons yet"}
                  </p>

                  <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-north-red">
                    Open {subject.name}
                    <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10 rounded-[2rem] border border-border bg-paper/60 p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              { title: "Learn the idea", text: "Short, clear explanations that focus on understanding." },
              { title: "Practice it", text: "Questions that check your knowledge and explain every answer." },
              { title: "Keep it", text: "Reviews that come back at the right time so it sticks." },
            ].map((item, i) => (
              <div key={item.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface border border-border text-xs font-bold text-north-red">{i + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1 text-sm leading-7 text-foreground-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SiteFooter />
    </div>
  );
}
