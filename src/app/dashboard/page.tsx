import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";

const SUBJECTS = [
  {
    key: "english",
    label: "English",
    meta: "Grammar · Reading · Writing",
    progress: 32,
    next: "Nouns and Verbs",
    tone: "bg-north-red-soft text-north-red",
    bar: "bg-north-red",
  },
  {
    key: "mathematics",
    label: "Mathematics",
    meta: "Algebra · Geometry · Calculation",
    progress: 18,
    next: "Algebraic Expressions",
    tone: "bg-subject-mathematics-soft text-subject-mathematics",
    bar: "bg-subject-mathematics",
  },
  {
    key: "biology",
    label: "Biology",
    meta: "Cells · Living systems · Heredity",
    progress: 8,
    next: "Cell Structure",
    tone: "bg-subject-biology-soft text-subject-biology",
    bar: "bg-subject-biology",
  },
  {
    key: "chemistry",
    label: "Chemistry",
    meta: "Matter · Atomic structure · Reactions",
    progress: 0,
    next: "Introduction to Atoms",
    tone: "bg-subject-chemistry-soft text-subject-chemistry",
    bar: "bg-subject-chemistry",
  },
];

const WEAK_AREAS = [
  { subject: "English", topic: "Possessive determiners", note: "A quick review will help" },
  { subject: "Mathematics", topic: "Negative coefficients", note: "Common exam slip" },
  { subject: "Biology", topic: "Chloroplasts and photosynthesis", note: "Worth another look" },
];

const ACTIVITY = [
  { subject: "English", text: "Finished a practice set", meta: "4/5 correct", dot: "bg-north-red" },
  { subject: "Mathematics", text: "Reviewed negative coefficients", meta: "3/3 correct", dot: "bg-subject-mathematics" },
  { subject: "Biology", text: "Started Cell Structure", meta: "Lesson opened", dot: "bg-subject-biology" },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-8 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Your learning space</p>
            <h1 className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-foreground">
              Welcome back.
            </h1>
            <p className="mt-3 max-w-xl text-base leading-8 text-foreground-muted">
              Here&apos;s what matters today. One focused session is enough to make progress.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-foreground-muted uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              Demo preview
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <section className="surface-card relative overflow-hidden p-6 sm:p-8">
            <div className="north-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="north-micro text-north-red">Next up</p>
                  <h2 className="mt-3 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
                    Pick up where you left off.
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-7 text-foreground-muted">
                    English · Nouns and Verbs. You&apos;re close to finishing this lesson.
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-surface px-4 py-3 text-center">
                  <p className="font-serif text-2xl font-bold tracking-[-0.03em] text-foreground">15</p>
                  <p className="text-[10px] font-semibold tracking-[0.12em] text-foreground-subtle uppercase">Minutes</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href="/learn/english" className="btn-primary group">
                  Continue lesson
                  <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
                <Link href="/learn" className="btn-secondary">Browse all subjects</Link>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Continue", value: "English lesson", note: "5 min left" },
                  { label: "Review", value: "6 cards due", note: "Memory check" },
                  { label: "Practice", value: "3 questions", note: "Quick win" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-border bg-surface/80 px-4 py-4">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-foreground-subtle uppercase">{item.label}</p>
                    <p className="mt-2 text-sm font-semibold text-foreground">{item.value}</p>
                    <p className="mt-1 text-[11px] text-foreground-muted">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="surface-card p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="north-micro text-foreground-subtle">Today&apos;s focus</p>
                <p className="mt-2 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">6 cards due</p>
                <p className="mt-1 text-xs text-foreground-muted">A small review keeps memory strong.</p>
              </div>
              <div className="relative h-20 w-20 shrink-0 rounded-full" style={{ background: "conic-gradient(var(--north-red) 0 60%, #ece5dd 60% 100%)" }} aria-hidden="true">
                <div className="absolute inset-[7px] flex items-center justify-center rounded-full bg-surface">
                  <span className="font-serif text-lg font-bold text-foreground">60%</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {[
                { label: "English review", pct: 60 },
                { label: "Maths practice", pct: 30 },
                { label: "Biology lesson", pct: 10 },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-foreground">{row.label}</span>
                    <span className="font-semibold tabular-nums text-foreground-muted">{row.pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full rounded-full bg-[var(--gradient-red)]" style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <Link href="/learn/english" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-surface px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-north-red/40 hover:bg-paper">
              Start review
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>
            </Link>
          </section>
        </div>

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Your subjects</p>
              <h2 className="mt-4 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground">Keep moving forward.</h2>
            </div>
            <Link href="/learn" className="hidden text-sm font-semibold text-north-red hover:text-north-red-deep sm:inline-flex items-center gap-2">
              See all
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SUBJECTS.map((s) => (
              <Link key={s.key} href={`/learn/${s.key}`} className="surface-card surface-card-hover group p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold ${s.tone}`}>
                    {s.label.slice(0, 1)}
                  </span>
                  <span className="rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold tabular-nums text-foreground-muted">{s.progress}%</span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold tracking-[-0.02em] text-foreground">{s.label}</h3>
                <p className="mt-1 text-[11px] leading-5 text-foreground-subtle">{s.meta}</p>
                <div className="mt-5">
                  <div className="h-1.5 overflow-hidden rounded-full bg-paper-deep">
                    <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${Math.max(s.progress, 4)}%` }} />
                  </div>
                </div>
                <p className="mt-4 text-xs text-foreground-muted">
                  <span className="text-foreground-subtle">Next:</span> {s.next}
                </p>
                <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-north-red">
                  {s.progress > 0 ? "Continue" : "Start"}
                  <svg className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <section className="surface-card p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="north-micro text-foreground-subtle">Needs attention</p>
                <h2 className="mt-2 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">Worth another look</h2>
              </div>
              <span className="rounded-full bg-warning-soft px-2.5 py-1 text-[10px] font-semibold text-warning">3 topics</span>
            </div>
            <div className="mt-5 space-y-3">
              {WEAK_AREAS.map((item) => (
                <div key={item.topic} className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-paper/40 px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{item.topic}</p>
                    <p className="mt-0.5 text-[11px] text-foreground-muted">{item.subject} · {item.note}</p>
                  </div>
                  <Link href={`/learn/${item.subject.toLowerCase()}`} className="shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-foreground hover:border-north-red/30 hover:text-north-red">
                    Practise
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <section className="surface-card p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="north-micro text-foreground-subtle">Recent activity</p>
                <h2 className="mt-2 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">You&apos;re building momentum</h2>
              </div>
            </div>
            <div className="mt-5 space-y-4">
              {ACTIVITY.map((item) => (
                <div key={item.text} className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.dot}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">{item.text}</p>
                    <p className="mt-0.5 text-[11px] text-foreground-muted">{item.subject}</p>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-foreground-subtle">{item.meta}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-paper px-4 py-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.5 5 5.5.8-4 3.9.9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-3.9 5.5-.8L12 3z"/></svg>
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">North says</p>
                  <p className="mt-1 text-xs leading-6 text-foreground-muted">A short review today will make your next lesson easier. Start with the 6 English cards.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
