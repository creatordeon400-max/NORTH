import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { getSubjectOverview } from "@/modules/learning";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ subject: string }> };

export default async function SubjectPage({ params }: PageProps) {
  const { subject: subjectSlug } = await params;
  const overview = await getSubjectOverview(subjectSlug);
  if (!overview) notFound();
  const { subject, topics, lessons, questionCount } = overview;
  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-8 sm:py-10">
        <Link href="/learn" className="group inline-flex items-center gap-2 text-sm font-medium text-foreground-muted transition-colors hover:text-north-red">
          <svg className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to the learning hub
        </Link>
        <section className="mt-6 surface-card p-6 sm:p-8">
          <p className="north-micro text-north-red">Subject</p>
          <h1 className="mt-3 font-serif text-[clamp(2rem,4.5vw,3rem)] font-bold tracking-[-0.03em] text-foreground">{subject.name}</h1>
          <p className="mt-3 max-w-xl text-base leading-8 text-foreground-muted">{subject.description || "A NORTH pilot subject."}</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm text-foreground-muted">
            <span><span className="font-semibold text-foreground tabular-nums">{topics.length}</span> topic{topics.length === 1 ? "" : "s"}</span>
            <span><span className="font-semibold text-foreground tabular-nums">{lessons.length}</span> lesson{lessons.length === 1 ? "" : "s"}</span>
            <span><span className="font-semibold text-foreground tabular-nums">{questionCount}</span> question{questionCount === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {questionCount > 0 && <Link href={`/practice/${subject.slug}`} className="btn-primary inline-flex rounded-full px-5 py-2.5 text-sm font-semibold text-white">Practice {subject.name}</Link>}
            <Link href="/practice" className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted">Exam Centre</Link>
          </div>
        </section>
        <section className="mt-10">
          <p className="eyebrow">Topics and lessons</p>
          <h2 className="mt-4 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">Study in a clear order.</h2>
          {topics.length === 0 ? (
            <div className="surface-card mt-6 p-8 text-center"><p className="font-serif text-xl font-bold tracking-[-0.02em] text-foreground">No topics are published for this subject yet.</p><p className="mt-2 text-sm text-foreground-muted">Content is added as the NORTH syllabus is authored and seeded.</p></div>
          ) : (
            <div className="mt-6 grid gap-4">
              {topics.map((topic) => {
                const topicLessons = lessons.filter((lesson) => lesson.topicId === topic.id);
                return (
                  <div key={topic.id} className="surface-card p-6 sm:p-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.14em] text-foreground-subtle uppercase">Topic</p>
                        <h3 className="mt-2 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">{topic.title}</h3>
                        {topic.summary ? <p className="mt-2 max-w-2xl text-sm leading-7 text-foreground-muted">{topic.summary}</p> : null}
                      </div>
                      <span className="shrink-0 self-start rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold tabular-nums text-foreground-muted">{topicLessons.length} lesson{topicLessons.length === 1 ? "" : "s"}</span>
                    </div>
                    {topicLessons.length === 0 ? (
                      <p className="mt-5 rounded-2xl border border-border bg-paper/50 px-4 py-3 text-sm text-foreground-muted">No published lessons in this topic yet.</p>
                    ) : (
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {topicLessons.map((lesson) => (
                          <Link key={lesson.id} href={`/learn/${subject.slug}/${topic.slug}/${lesson.slug}`} className="group rounded-2xl border border-border bg-paper/50 px-4 py-4 transition-colors hover:border-north-red/30 hover:bg-white">
                            <p className="text-sm font-semibold text-foreground group-hover:text-north-red">{lesson.title}</p>
                            <p className="mt-1 text-[11px] leading-5 text-foreground-muted">{lesson.strand || "General"}</p>
                            {lesson.summary ? <p className="mt-2 text-xs leading-6 text-foreground-muted">{lesson.summary}</p> : null}
                            <p className="mt-2 text-[11px] font-semibold text-foreground-subtle tabular-nums">{lesson.estimatedMinutes} min</p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
