import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";

const TRUST_POINTS = [
  { label: "Built for", value: "JAMB · WAEC · NECO" },
  { label: "Core subjects", value: "English, Maths, Biology, Chemistry" },
  { label: "Learning model", value: "Explain · Practise · Review" },
];

const COURSE_INPUTS = [
  { type: "PDF", title: "Syllabus & past questions", detail: "Turn long documents into a clear chapter route.", out: "Chapter map" },
  { type: "DOC", title: "Notes & handouts", detail: "Organise class material so key ideas come first.", out: "Study plan" },
  { type: "IMG", title: "Board & worksheet photos", detail: "Capture what happened in class and make it usable.", out: "Readable lesson" },
  { type: "AUD", title: "Recordings & voice notes", detail: "Pull the important points into something you can revisit.", out: "Key points" },
  { type: "VID", title: "Video & web links", detail: "Keep useful resources inside one course, not ten tabs.", out: "Guided practice" },
  { type: "WEB", title: "Saved pages", detail: "Collect scattered references into one place to study from.", out: "One course" },
];

const STEPS = [
  {
    n: "01",
    title: "Bring what you have",
    text: "Import a PDF, notes, a photo, a recording or a link. NORTH turns it into an organised course you can actually move through.",
  },
  {
    n: "02",
    title: "Learn by doing",
    text: "Get clear explanations, answer questions, and see why an answer is right or wrong the moment it matters.",
  },
  {
    n: "03",
    title: "Remember what matters",
    text: "Your review comes back at the right time, so difficult ideas get attention and strong ones stay strong.",
  },
];

function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="north-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="hero-glow -left-24 top-0 h-[32rem] w-[32rem]" aria-hidden="true" />
        <div className="hero-glow right-0 top-24 h-[24rem] w-[24rem]" aria-hidden="true" />

        <div className="container-shell relative pb-14 pt-10 sm:pb-18 sm:pt-14 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
            <div className="max-w-2xl">
              <p className="eyebrow anim-fade-up">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-north-red anim-pulse-soft" aria-hidden="true" />
                  A smarter way to study
                </span>
              </p>

              <h1 className="display-hero anim-fade-up delay-1 mt-6 text-foreground">
                Turn your course
                <br />
                into <span className="text-gradient">real understanding.</span>
              </h1>

              <p className="lead anim-fade-up delay-2 mt-6 max-w-xl">
                NORTH takes the materials you already have and turns them into a guided
                learning path, with clear explanations, practice that teaches, and reviews
                that show up when you need them.
              </p>

              <div className="anim-fade-up delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/dashboard" className="btn-primary group">
                  Start learning free
                  <ArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link href="#how-it-works" className="btn-secondary">
                  See how it works
                </Link>
              </div>

              <div className="anim-fade-up delay-4 mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-foreground-muted">
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                  Free to start
                </span>
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                  No streak pressure
                </span>
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                  Built for exam success
                </span>
              </div>
            </div>

            {/* Product preview */}
            <div className="relative mx-auto w-full max-w-[38rem] anim-fade-up delay-3">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-[radial-gradient(ellipse_at_center,rgba(200,30,42,0.14),transparent_68%)]" aria-hidden="true" />
              <div className="relative surface-card overflow-hidden p-3 sm:p-4">
                <div className="flex items-center justify-between gap-4 border-b border-border px-2 pb-3 sm:px-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e86a6a]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e7c46a]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#7dc79a]" />
                  </div>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-foreground-subtle uppercase">Your learning space</p>
                  <span className="rounded-full bg-north-red-soft px-2.5 py-1 text-[10px] font-semibold text-north-red">Live preview</span>
                </div>

                <div className="grid gap-3 p-2 pt-4 sm:p-3 sm:pt-4">
                  <div className="rounded-2xl bg-paper p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="north-micro text-north-red">Today&apos;s plan</p>
                        <p className="mt-2 font-serif text-2xl font-bold tracking-[-0.03em] text-foreground">3 clear steps</p>
                        <p className="mt-1 text-xs text-foreground-muted">A focused session, about 15 minutes.</p>
                      </div>
                      <div className="relative h-16 w-16 shrink-0 rounded-full" style={{ background: "conic-gradient(var(--north-red) 0 72%, #eadfd8 72% 100%)" }} aria-hidden="true">
                        <div className="absolute inset-[6px] flex items-center justify-center rounded-full bg-paper text-[11px] font-bold text-foreground">72%</div>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2">
                      {[
                        { t: "Review", d: "English · 6 cards due", s: "Ready" },
                        { t: "Learn", d: "Mathematics · Algebraic expressions", s: "Next" },
                        { t: "Practice", d: "Biology · Cell structure", s: "Queued" },
                      ].map((row, i) => (
                        <div key={row.t} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5">
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${i === 0 ? "bg-north-red text-white" : "bg-paper text-foreground-muted"}`}>{i + 1}</span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-foreground">{row.t} <span className="font-normal text-foreground-muted">· {row.d}</span></p>
                          </div>
                          <span className={`shrink-0 text-[10px] font-semibold ${i === 0 ? "text-north-red" : "text-foreground-subtle"}`}>{row.s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border bg-surface p-4">
                      <p className="north-micro text-foreground-subtle">Quick check</p>
                      <p className="mt-2 text-sm font-semibold leading-6 text-foreground">Which word is a <span className="text-north-red">proper noun</span>?</p>
                      <div className="mt-3 space-y-1.5">
                        {["school", "Lagos", "book"].map((opt, i) => (
                          <div key={opt} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] ${i === 1 ? "bg-success-soft font-semibold text-success ring-1 ring-success/20" : "bg-paper text-foreground-muted"}`}>
                            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold ${i === 1 ? "bg-success text-white" : "bg-surface border border-border text-foreground-subtle"}`}>{String.fromCharCode(65 + i)}</span>
                            {opt}
                            {i === 1 && <svg className="ml-auto h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-ink p-4 text-paper">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-north-red text-[10px] font-bold text-white">T</span>
                        <div>
                          <p className="text-xs font-semibold text-white">Terry</p>
                          <p className="text-[10px] text-paper/50">Your tutor</p>
                        </div>
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#7dd9a4] anim-pulse-soft" aria-hidden="true" />
                      </div>
                      <p className="mt-3 text-[11px] leading-6 text-paper/70">
                        &ldquo;Good catch. <span className="text-white">Lagos</span> names a specific place, so it&apos;s a proper noun. Want to try one more?&rdquo;
                      </p>
                      <div className="mt-3 flex gap-1.5">
                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-medium text-paper/70">Try another</span>
                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-medium text-paper/70">Explain why</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-3 -bottom-5 hidden w-44 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-float)] sm:block anim-float">
                <p className="text-[10px] font-semibold tracking-[0.12em] text-foreground-subtle uppercase">Memory strength</p>
                <p className="mt-2 font-serif text-2xl font-bold tracking-[-0.03em] text-foreground">Strong</p>
                <div className="mt-2 flex gap-1">
                  {[1,1,1,1,0].map((on, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${on ? "bg-north-red" : "bg-border"}`} />)}
                </div>
                <p className="mt-2 text-[10px] text-foreground-muted">Next review in 3 days</p>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-6 border-t border-border pt-8 sm:grid-cols-3">
            {TRUST_POINTS.map((p) => (
              <div key={p.label} className="flex items-start gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-north-red" aria-hidden="true" />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-foreground-subtle uppercase">{p.label}</p>
                  <p className="mt-1 text-sm font-medium text-foreground">{p.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM / PROMISE */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end lg:gap-16">
            <div>
              <p className="eyebrow">Why NORTH feels different</p>
              <h2 className="display-section mt-5 text-foreground">
                Studying shouldn&apos;t feel like <span className="text-gradient">guesswork.</span>
              </h2>
            </div>
            <p className="lead max-w-2xl lg:justify-self-end">
              Most students don&apos;t struggle because they&apos;re lazy. They struggle because
              their materials are scattered, explanations are unclear, and nobody shows them
              what to do next. NORTH fixes the path, not just the content.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3 7h7v7H3V7zm11 0h7v7h-7V7zM3 17h7M14 17h7"/></svg>
                ),
                title: "Everything in one place",
                text: "Your PDFs, notes, photos and links become one organised course instead of a mess of tabs and folders.",
              },
              {
                icon: (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M8 7c0-2 1.8-3 4-3s4 1 4 3-1.8 3-4 3-4 1-4 3 1.8 3 4 3 4-1 4-3"/></svg>
                ),
                title: "Understanding, not memorising",
                text: "Every answer comes with a clear explanation, so a mistake becomes a lesson instead of a dead end.",
              },
              {
                icon: (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                ),
                title: "A next step, always",
                text: "You always know what to do today. No planning, no guilt, no wondering where to start.",
              },
            ].map((card) => (
              <div key={card.title} className="surface-card surface-card-hover p-6 sm:p-7">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-north-red-soft text-north-red">
                  {card.icon}
                </span>
                <h3 className="mt-5 font-serif text-xl font-bold tracking-[-0.02em] text-foreground">{card.title}</h3>
                <p className="mt-3 text-sm leading-7 text-foreground-muted">{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="section-pad border-y border-border bg-paper/50">
        <div className="container-shell">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow eyebrow-center justify-center">How it works</p>
            <h2 className="display-section mt-5 text-foreground">
              From messy material to <span className="text-gradient">clear progress.</span>
            </h2>
            <p className="lead mx-auto mt-5 max-w-xl">
              Three simple steps. No complicated setup. Just bring what you&apos;re studying.
            </p>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.n} className="surface-card surface-card-hover relative p-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="metric-value text-5xl text-north-red/15">{step.n}</span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper text-north-red">
                    {i === 0 && <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 12l-4-4m4 4l4-4M4 20h16"/></svg>}
                    {i === 1 && <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9a2.5 2.5 0 115 0c0 1.5-2.5 2.25-2.5 4m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
                    {i === 2 && <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m14.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-13.357 2m13.357-2H15"/></svg>}
                  </span>
                </div>
                <h3 className="mt-8 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-foreground-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IMPORT / WHAT YOU CAN BRING */}
      <section id="import" className="section-pad">
        <div className="container-shell">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
            <div>
              <p className="eyebrow">Bring your course</p>
              <h2 className="display-section mt-5 text-foreground">
                Whatever you have. <span className="text-gradient">It works here.</span>
              </h2>
            </div>
            <p className="lead max-w-xl lg:justify-self-end">
              A syllabus PDF, a photo of the board, a voice note from class. NORTH pulls it
              together into one clear course so nothing useful gets lost.
            </p>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COURSE_INPUTS.map((item) => (
              <div key={item.type} className="surface-card surface-card-hover group p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 items-center rounded-xl bg-ink px-3 text-[10px] font-bold tracking-[0.14em] text-white">{item.type}</span>
                  <span className="text-[10px] font-semibold tracking-[0.12em] text-foreground-subtle uppercase">Source</span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold tracking-[-0.02em] text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-foreground-muted">{item.detail}</p>
                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs font-semibold text-north-red">
                  <span>{item.out}</span>
                  <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEARNING EXPERIENCE / PRODUCT DEPTH */}
      <section id="experience" className="section-pad border-y border-border bg-paper/50 overflow-hidden">
        <div className="container-shell">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="eyebrow">Built for real understanding</p>
              <h2 className="display-section mt-5 text-foreground">
                Not just content. <span className="text-gradient">A learning system.</span>
              </h2>
              <p className="lead mt-5 max-w-xl">
                NORTH is designed around how people actually learn: understand the idea,
                test yourself, get feedback, and come back at the right moment.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  { title: "Explanations that make sense", text: "Plain-language teaching that shows the why, not just the answer." },
                  { title: "Practice with instant feedback", text: "Know right away what you got right, what you missed, and how to fix it." },
                  { title: "Reviews timed for your memory", text: "Hard topics come back sooner. Easy ones give you space. No manual planning." },
                ].map((f, i) => (
                  <div key={f.title} className="flex gap-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-north-red-soft text-xs font-bold text-north-red">{i + 1}</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{f.title}</p>
                      <p className="mt-1 text-sm leading-7 text-foreground-muted">{f.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-6 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(200,30,42,0.1),transparent_70%)]" aria-hidden="true" />
              <div className="relative space-y-4">
                <div className="surface-card p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="north-micro text-foreground-subtle">Practice question</p>
                    <span className="rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold text-foreground-muted">Mathematics</span>
                  </div>
                  <p className="mt-4 font-serif text-xl font-bold leading-snug tracking-[-0.02em] text-foreground">
                    Evaluate <span className="text-north-red">2x + 5</span> when x = 3.
                  </p>
                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    {["8", "10", "11", "13"].map((opt, i) => (
                      <div key={opt} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${i === 2 ? "border-success/30 bg-success-soft font-semibold text-success" : "border-border bg-surface text-foreground-muted"}`}>
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${i === 2 ? "bg-success text-white" : "bg-paper text-foreground-subtle"}`}>{String.fromCharCode(65 + i)}</span>
                        {opt}
                        {i === 2 && <span className="ml-auto text-[10px] font-bold uppercase tracking-wide">Correct</span>}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl bg-paper px-4 py-3">
                    <p className="text-xs leading-6 text-foreground-muted"><span className="font-semibold text-foreground">Why:</span> Substitute 3 for x. 2(3) + 5 = 6 + 5 = 11.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="surface-card p-5">
                    <p className="north-micro text-foreground-subtle">Review strength</p>
                    <p className="mt-3 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground">7<span className="text-lg text-foreground-muted">/10</span></p>
                    <p className="mt-1 text-xs text-foreground-muted">Concepts holding steady</p>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                      <div className="h-full w-[70%] rounded-full bg-[var(--gradient-red)]" />
                    </div>
                  </div>
                  <div className="surface-card p-5">
                    <p className="north-micro text-foreground-subtle">Next review</p>
                    <p className="mt-3 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground">6 <span className="text-lg font-semibold text-foreground-muted">cards</span></p>
                    <p className="mt-1 text-xs text-foreground-muted">Due today · about 4 minutes</p>
                    <div className="mt-4 flex -space-x-1.5">
                      {["E","M","B"].map((l, i) => (
                        <span key={l} className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface text-[9px] font-bold ${i===0?"bg-north-red-soft text-north-red":i===1?"bg-subject-mathematics-soft text-subject-mathematics":"bg-subject-biology-soft text-subject-biology"}`}>{l}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TERRY / CHARACTER */}
      <section id="terry" className="section-pad">
        <div className="container-shell">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
            <div className="relative order-2 lg:order-1">
              <div className="absolute -inset-6 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(200,30,42,0.12),transparent_68%)]" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] border border-border bg-[linear-gradient(180deg,#fff_0%,#fbf5f2_100%)] p-8 shadow-[var(--shadow-card)] sm:p-10">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-foreground-subtle uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-success anim-pulse-soft" aria-hidden="true" />
                    In your corner
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-foreground-subtle uppercase">NORTH Guide</span>
                </div>

                <div className="mt-8 flex flex-col items-center text-center">
                  <div className="relative">
                    <div className="absolute inset-0 scale-125 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(200,30,42,0.18),transparent_70%)]" aria-hidden="true" />
                    <svg viewBox="0 0 160 160" className="relative h-44 w-44 sm:h-52 sm:w-52" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="North, the NORTH guide character">
                      <ellipse cx="80" cy="136" rx="44" ry="8" fill="#1D1D1F" fillOpacity="0.08"/>
                      <circle cx="80" cy="78" r="54" fill="#C81E2A" fillOpacity="0.08"/>
                      <circle cx="80" cy="72" r="34" fill="#F5EDEA"/>
                      <path d="M48 66C48 48.5 61.5 38 80 38C98.5 38 112 48.5 112 66C112 54 102.5 47 92 44.5C87.5 51 80.5 54.5 71 55.2C60.5 56 53 59.5 48 67.5V66Z" fill="#3A353A"/>
                      <path d="M50 98C50 89.5 56.8 84 65.5 82.5L80 95L94.5 82.5C103.2 84 110 89.5 110 98V124H50V98Z" fill="#F5F5F7"/>
                      <path d="M80 95L86.5 124H73.5L80 95Z" fill="#C81E2A"/>
                      <circle cx="70" cy="74" r="4.2" fill="#1D1D1F"/>
                      <circle cx="90" cy="74" r="4.2" fill="#1D1D1F"/>
                      <circle cx="71.4" cy="72.6" r="1.4" fill="#FFFFFF"/>
                      <circle cx="91.4" cy="72.6" r="1.4" fill="#FFFFFF"/>
                      <circle cx="63" cy="83.5" r="4" fill="#E8CFCB" fillOpacity="0.7"/>
                      <circle cx="97" cy="83.5" r="4" fill="#E8CFCB" fillOpacity="0.7"/>
                      <path d="M76 86C77.8 87.8 79 88.5 80 88.5C81 88.5 82.2 87.8 84 86" stroke="#1D1D1F" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M73 93C75.8 96.2 78 97.5 80 97.5C82 97.5 84.2 96.2 87 93" stroke="#1D1D1F" strokeWidth="2.4" strokeLinecap="round"/>
                      <circle cx="116" cy="44" r="12" fill="#C81E2A"/>
                      <path d="M116 38V50M110 44H122" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <p className="mt-5 font-serif text-3xl font-bold tracking-[-0.03em] text-foreground">North</p>
                  <p className="mt-1 text-sm font-medium text-north-red">Your study guide</p>
                  <p className="mt-4 max-w-sm text-sm leading-7 text-foreground-muted">
                    A friendly face for a serious goal. North helps you stay oriented, understand
                    mistakes, and keep moving when studying feels heavy.
                  </p>
                </div>

                <div className="mt-8 grid gap-2 sm:grid-cols-3">
                  {["Explains clearly", "Spots the gap", "Plans the next step"].map((label) => (
                    <div key={label} className="rounded-xl border border-border bg-surface px-3 py-3 text-center text-[11px] font-semibold text-foreground">
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <p className="eyebrow">A guide, not a gimmick</p>
              <h2 className="display-section mt-5 text-foreground">
                Serious learning. <span className="text-gradient">Human support.</span>
              </h2>
              <p className="lead mt-5 max-w-xl">
                NORTH is built to feel calm and capable, not childish or noisy. North, the
                guide character, is there to make hard work feel lighter, while keeping the
                focus on your progress.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  "Encouragement without pressure or fake hype.",
                  "Help after a wrong answer, not just a red mark.",
                  "A clear next move when you donâ€™t know where to start.",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                    </span>
                    <p className="text-sm leading-7 text-foreground-muted">{point}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 rounded-2xl border border-border bg-paper px-4 py-3 text-xs leading-6 text-foreground-muted">
                <span className="font-semibold text-foreground">Note:</span> North is the NORTH
                guide character and brand mark. The interactive 3D tutor, Terry, is a separate
                product character planned for a future stage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EXAM READINESS / TRUST */}
      <section className="border-y border-border bg-ink py-16 text-paper sm:py-20">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-3 text-[0.6875rem] font-bold tracking-[0.2em] uppercase text-paper/50">
                <span className="h-0.5 w-7 rounded-full bg-north-rose" aria-hidden="true" />
                Built for what matters
              </p>
              <h2 className="mt-5 font-serif text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1] tracking-[-0.035em] text-white">
                Ready for the exams
                <br />
                <span className="text-[#f07a7a]">that shape your future.</span>
              </h2>
              <p className="mt-5 max-w-xl text-base leading-8 text-paper/65">
                NORTH is being built for Nigerian secondary school learners preparing for
                JAMB, WAEC and NECO, with the depth and quality to grow far beyond.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { k: "Exam focus", v: "JAMB, WAEC, NECO", d: "Practice shaped around the exams you actually face." },
                { k: "Core subjects", v: "4 key subjects", d: "English, Mathematics, Biology and Chemistry to start." },
                { k: "Learning style", v: "Calm & focused", d: "No noise, no gimmicks. Just clear progress." },
                { k: "Built to grow", v: "Beyond exams", d: "A foundation for a full global learning platform." },
              ].map((item) => (
                <div key={item.k} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-paper/40">{item.k}</p>
                  <p className="mt-2 font-serif text-xl font-bold tracking-[-0.02em] text-white">{item.v}</p>
                  <p className="mt-2 text-xs leading-6 text-paper/55">{item.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section-pad relative overflow-hidden">
        <div className="north-dots pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="container-shell relative">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow eyebrow-center justify-center">Start today</p>
            <h2 className="display-section mt-5 text-foreground">
              Your next step is <span className="text-gradient">clear.</span>
            </h2>
            <p className="lead mx-auto mt-5 max-w-xl">
              Bring one subject. Take one lesson. See how it feels to study with a system
              that actually has your back.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/dashboard" className="btn-primary group">
                Start learning free
                <ArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link href="/learn" className="btn-secondary">
                Explore subjects
              </Link>
            </div>
            <p className="mt-5 text-xs text-foreground-subtle">
              Free to start Â· No account needed for this preview
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
