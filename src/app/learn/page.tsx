import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";

const EXAM_FOCUS = ["JAMB", "WAEC", "NECO"] as const;

const SUBJECTS = [
  {
    id: "english",
    name: "English",
    icon: "E",
    description: "Reading, writing, grammar and comprehension.",
    progress: 32,
    lessonsTotal: 12,
    lessonsComplete: 4,
    nextLesson: "Parts of Speech: Nouns and Verbs",
    topics: ["Grammar", "Comprehension", "Composition", "Literature"],
    tone: "bg-north-red-soft text-north-red",
    bar: "bg-north-red",
  },
  {
    id: "mathematics",
    name: "Mathematics",
    icon: "M",
    description: "Algebra, geometry, calculation and problem solving.",
    progress: 18,
    lessonsTotal: 12,
    lessonsComplete: 2,
    nextLesson: "Algebraic Expressions",
    topics: ["Algebra", "Geometry", "Arithmetic", "Statistics"],
    tone: "bg-subject-mathematics-soft text-subject-mathematics",
    bar: "bg-subject-mathematics",
  },
  {
    id: "biology",
    name: "Biology",
    icon: "B",
    description: "Life sciences, cells and living systems.",
    progress: 8,
    lessonsTotal: 10,
    lessonsComplete: 1,
    nextLesson: "Cell Structure",
    topics: ["Cell Biology", "Genetics", "Ecology", "Human Body"],
    tone: "bg-subject-biology-soft text-subject-biology",
    bar: "bg-subject-biology",
  },
  {
    id: "chemistry",
    name: "Chemistry",
    icon: "C",
    description: "Atoms, elements, reactions and matter.",
    progress: 0,
    lessonsTotal: 10,
    lessonsComplete: 0,
    nextLesson: "Introduction to Atoms",
    topics: ["Atomic Structure", "Bonds", "Reactions", "Matter"],
    tone: "bg-subject-chemistry-soft text-subject-chemistry",
    bar: "bg-subject-chemistry",
  },
] as const;

export default function LearnHubPage() {
  const featured = SUBJECTS[0];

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
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="north-micro text-foreground-subtle">Continue where you left off</p>
                  <p className="mt-3 font-serif text-2xl font-bold leading-tight tracking-[-0.02em] text-foreground">
                    {featured.nextLesson}
                  </p>
                  <p className="mt-2 text-sm text-foreground-muted">{featured.name} · About 15 minutes</p>
                </div>
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${featured.tone}`}>
                  {featured.icon}
                </span>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between gap-3 text-[11px] text-foreground-muted">
                  <span>{featured.lessonsComplete} of {featured.lessonsTotal} lessons</span>
                  <span className="font-semibold tabular-nums">{featured.progress}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                  <div className="h-full rounded-full bg-[var(--gradient-red)]" style={{ width: `${featured.progress}%` }} />
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-paper px-4 py-4">
                <p className="text-xs leading-6 text-foreground-muted">
                  <span className="font-semibold text-foreground">What you&apos;ll do:</span> learn the idea, answer a few questions, and get instant feedback.
                </p>
              </div>

              <Link href={`/learn/${featured.id}`} className="btn-primary group mt-5 w-full">
                Continue lesson
                <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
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

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {SUBJECTS.map((subject) => (
              <Link key={subject.id} href={`/learn/${subject.id}`} className="surface-card surface-card-hover group flex flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${subject.tone}`}>
                      {subject.icon}
                    </span>
                    <div>
                      <h3 className="font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">{subject.name}</h3>
                      <p className="mt-1 text-sm leading-6 text-foreground-muted">{subject.description}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold tabular-nums text-foreground-muted">
                    {subject.lessonsComplete}/{subject.lessonsTotal}
                  </span>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between gap-3 text-[11px] text-foreground-muted">
                    <span>Progress</span>
                    <span className="font-semibold tabular-nums">{subject.progress}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                    <div className={`h-full rounded-full ${subject.bar}`} style={{ width: `${Math.max(subject.progress, 4)}%` }} />
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-border bg-paper/50 px-4 py-3">
                  <p className="text-[10px] font-semibold tracking-[0.12em] text-foreground-subtle uppercase">Next lesson</p>
                  <p className="mt-1 text-sm font-medium text-foreground">{subject.nextLesson}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {subject.topics.map((topic) => (
                    <span key={topic} className="rounded-full bg-surface-muted px-2.5 py-1 text-[10px] font-medium text-foreground-muted">
                      {topic}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-north-red">
                  {subject.progress > 0 ? "Continue path" : "Start path"}
                  <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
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
