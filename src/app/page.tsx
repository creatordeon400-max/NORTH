import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { HighlightsCarousel } from "@/components/home/highlights-carousel";
import { QuickCheckPreview } from "@/components/home/quick-check-preview";
import { MagneticLink } from "@/components/preview/magnetic-link";
import { NorthMotionMark } from "@/components/preview/north-motion-mark";
import { Reveal } from "@/components/ui/reveal";

const ANCHORS = [
  { href: "#highlights", label: "Highlights" },
  { href: "#how-it-works", label: "How you learn" },
  { href: "#subjects", label: "Subjects" },
  { href: "#meet-nova", label: "Meet Nova" },
  { href: "#ecosystem", label: "Platform" },
  { href: "#download-north", label: "Download" },
] as const;

const SUBJECT_CARDS = [
  {
    slug: "english",
    name: "English",
    tag: "Required for JAMB",
    summary: "Grammar, reading comprehension, sentence structure and writing clarity.",
    dot: "#c81e2a",
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    tag: "Core JAMB & WAEC",
    summary: "Algebra, geometry, equations and step-by-step problem solving.",
    dot: "#8b2f2a",
  },
  {
    slug: "biology",
    name: "Biology",
    tag: "Life Sciences",
    summary: "Cell structure, genetics, ecology and living systems made visual.",
    dot: "#a03a4a",
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    tag: "Physical Sciences",
    summary: "Atoms, bonding, chemical reactions and matter without guesswork.",
    dot: "#b45309",
  },
] as const;

const ECOSYSTEM_MODULES = [
  { name: "Learning Paths", status: "Active in Preview", detail: "Structured topics and step-by-step lessons." },
  { name: "Exam Centre", status: "In Progress", detail: "JAMB, WAEC and NECO practice with server grading." },
  { name: "Study Studio", status: "Planned · M4", detail: "Notes, flashcards and spaced-repetition decks." },
  { name: "Academic Intelligence", status: "Planned · M3", detail: "Honest mastery tracking from real attempts." },
  { name: "Terry · 3D AI Tutor", status: "Planned · M5", detail: "Dedicated male 3D human-like subject teacher." },
  { name: "Moderated Community", status: "Planned · M6", detail: "Safe, moderated discussion boards for learners." },
] as const;

export default function HomePage() {
  return (
    <div className="bg-white text-[#1d1d1f]">
      {/* HERO PRODUCT STAGE */}
      <section className="np-shell pb-10 pt-10 text-center sm:pt-14 lg:pt-20">
        <div className="np-rise flex flex-col items-center">
          <NorthMotionMark />
          <p className="mt-4 text-[21px] font-semibold leading-none tracking-[0.011em] text-[#1d1d1f]">
            NORTH · Beyond Learning
          </p>
        </div>

        <p className="np-rise np-delay-1 mt-3 text-[12px] font-semibold leading-[1.33] tracking-[-0.01em] text-[#b64400]">
          JAMB · WAEC · NECO Pilot Platform
        </p>

        <h1 className="np-display np-rise np-delay-1 mx-auto mt-5 max-w-[960px] text-[#1d1d1f]">
          Real understanding.
          <br />
          <span className="text-[#c81e2a]">Beyond Learning.</span>
        </h1>

        <p className="np-rise np-delay-2 mx-auto mt-6 max-w-[660px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070] sm:text-[20px]">
          NORTH turns scattered syllabuses and study notes into a calm, structured path — with
          clear explanations, server-graded JAMB practice and Nova by your side.
        </p>

        <div className="np-rise np-delay-3 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <MagneticLink
            href="/preview"
            className="np-btn np-btn-primary np-btn-lg w-full sm:w-auto"
          >
            Start JAMB Preview
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticLink>
          <Link href="/download" className="np-btn np-btn-outline np-btn-lg w-full sm:w-auto">
            Download NORTH
          </Link>
        </div>
      </section>

      {/* Hero Visual Stage with Nova Mascot + Floating Capsule */}
      <Reveal className="np-shell relative mt-2 sm:mt-4" y={24}>
        <section aria-label="NORTH student key art" className="relative">
          <div className="relative mx-auto w-full max-w-[920px] overflow-hidden rounded-[32px] bg-[#f5f5f7] px-6 pt-8 sm:px-12 sm:pt-12">
            <div className="grid w-full items-end gap-8 md:grid-cols-[0.95fr_1.05fr]">
              <div className="pb-8 text-left md:pb-12">
                <div className="inline-flex items-center gap-2.5 rounded-full bg-white px-3.5 py-2">
                  <Image src="/icon.svg" alt="" width={28} height={28} className="h-7 w-7 rounded-[8px]" />
                  <span className="text-[12px] font-semibold text-[#1d1d1f]">Nova · NORTH Mascot</span>
                </div>
                <h2 className="mt-5 text-[28px] font-semibold leading-[1.14] tracking-[-0.02em] text-[#1d1d1f]">
                  Designed for focus, from your first topic to exam day.
                </h2>
                <p className="mt-3 text-[15px] leading-[1.47] text-[#707070]">
                  Built for modest devices and real Nigerian secondary school syllabuses. No streak anxiety, no clutter — just your next meaningful step.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/learn" className="np-link inline-flex items-center gap-1.5 text-[15px]">
                    Browse demo lessons
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link href="/brand" className="np-link inline-flex items-center gap-1.5 text-[15px]">
                    Brand &amp; Nova icons
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <div className="relative flex justify-center self-end">
                <div className="pointer-events-none absolute bottom-6 left-1/2 h-[70%] w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(200,30,42,0.12)_0%,rgba(200,30,42,0)_72%)]" aria-hidden="true" />
                <Image
                  src="/brand/nova-mascot.png"
                  alt="Nova, the NORTH mascot — a friendly young Black woman with red-framed glasses, a red ribbon, and a cream NORTH sweater, holding a notebook"
                  width={480}
                  height={640}
                  priority
                  className="relative z-10 h-auto w-full max-w-[400px] select-none drop-shadow-[0_20px_44px_rgba(29,29,31,0.14)]"
                />
              </div>
            </div>
          </div>
          <div className="relative z-10 mx-auto -mt-5 flex w-[calc(100%-1.5rem)] max-w-[780px] flex-col gap-4 rounded-[28px] border border-[#d6d6d6] bg-white p-5 text-left sm:-mt-7 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
            <div>
              <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">Available now in development preview</p>
              <p className="mt-1 text-[15px] font-semibold leading-[1.3] text-[#1d1d1f]">JAMB Pilot · English, Mathematics, Biology &amp; Chemistry</p>
            </div>
            <Link href="/preview" className="np-btn np-btn-primary np-btn-sm shrink-0 inline-flex items-center gap-2">
              Open Preview
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Reveal>

      {/* IN-PAGE SECTION ANCHOR NAVIGATION */}
      <nav
        aria-label="Homepage sections"
        className="border-y border-[#e6e6e8] bg-white"
      >
        <div className="np-shell np-nav-scroll flex items-center justify-start gap-6 overflow-x-auto py-5 sm:justify-center sm:gap-9">
          {ANCHORS.map((anchor) => (
            <a
              key={anchor.href}
              href={anchor.href}
              className="shrink-0 text-[15px] font-medium leading-[1.4] tracking-[-0.02em] text-[#1d1d1f] transition-colors hover:text-[#c81e2a] sm:text-[17px]"
            >
              {anchor.label}
            </a>
          ))}
        </div>
      </nav>

      {/* HIGHLIGHTS STAGE */}
      <section id="highlights" className="bg-[#f5f5f7] py-16 lg:py-[90px]">
        <div className="np-shell">
          <HighlightsCarousel />
        </div>
      </section>

      {/* EDITORIAL FEATURE BLOCK: HOW YOU LEARN */}
      <section id="how-it-works" className="bg-white py-16 lg:py-[90px]">
        <div className="np-shell grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <p className="np-kicker np-kicker-red">How NORTH works</p>
            <h2 className="np-heading mt-4 text-[#1d1d1f]">
              Understand why. Not just which letter to tap.
            </h2>
            <p className="mt-5 text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              Every NORTH lesson teaches a concept cleanly, checks your grasp immediately, and
              turns mistakes into short explanations and hints instead of dead ends.
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  n: "01",
                  title: "Clear explanation first",
                  text: "Focused notes built around JAMB, WAEC and NECO syllabus objectives.",
                },
                {
                  n: "02",
                  title: "Server-verified practice",
                  text: "In the JAMB Preview, every submission is checked server-side against PostgreSQL.",
                },
                {
                  n: "03",
                  title: "A visible next step",
                  text: "Your dashboard always highlights what to study or review next.",
                },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fdecee] text-[12px] font-semibold text-[#c81e2a] tabular-nums">
                    {step.n}
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold text-[#1d1d1f]">{step.title}</p>
                    <p className="mt-1 text-[14px] leading-[1.45] text-[#707070]">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <QuickCheckPreview />
        </div>
      </section>

      {/* SUBJECTS STAGE */}
      <section id="subjects" className="bg-[#f5f5f7] py-16 lg:py-[90px]">
        <div className="np-shell">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="np-kicker np-kicker-red">Pilot Curriculum</p>
              <h2 className="np-heading mt-3 text-[#1d1d1f]">
                Four core subjects to start.
              </h2>
            </div>
            <Link href="/preview/jamb-setup" className="np-link text-[17px] font-medium">
              Build your JAMB set -&gt;
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECT_CARDS.map((subject) => (
              <Link
                key={subject.slug}
                href={`/preview/learn/${subject.slug}`}
                className="np-card np-card-interactive flex flex-col justify-between p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: subject.dot }}
                      aria-hidden="true"
                    />
                    <span className="text-[12px] font-medium text-[#707070]">{subject.tag}</span>
                  </div>
                  <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                    {subject.name}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.47] text-[#707070]">
                    {subject.summary}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#c81e2a]">
                  Open {subject.name} -&gt;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MEET NOVA & TERRY DISTINCTION */}
      <section id="meet-nova" className="bg-white py-16 lg:py-[90px]">
        <div className="np-shell grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="rounded-[28px] bg-[#f5f5f7] p-6 sm:p-10">
            <div className="mx-auto flex max-w-[360px] flex-col items-center rounded-[22px] bg-white p-5">
              <Image
                src="/brand/nova-mascot.png"
                alt="Nova, the official NORTH corporate mascot"
                width={768}
                height={1024}
                className="h-auto w-full max-w-[290px] object-contain"
              />
              <div className="mt-4 flex w-full items-center justify-between border-t border-[#e6e6e8] pt-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#1d1d1f]">Nova</p>
                  <p className="text-[12px] text-[#707070]">Official NORTH Mascot</p>
                </div>
                <Image
                  src="/brand/nova-mark-64.png"
                  alt="Nova small app badge"
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-[12px]"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="np-kicker np-kicker-red">Identity &amp; Characters</p>
            <h2 className="np-heading mt-4 text-[#1d1d1f]">
              Meet Nova — the face of NORTH.
            </h2>
            <p className="mt-5 text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              Nova welcomes students across the NORTH app icon, website, and onboarding flows.
              She represents curiosity, preparation, and clarity.
            </p>
            <div className="mt-6 rounded-[20px] border border-[#e6e6e8] bg-[#fafafc] p-5">
              <p className="text-[14px] font-semibold text-[#1d1d1f]">
                Separate from Terry (AI Subject Tutor)
              </p>
              <p className="mt-1.5 text-[14px] leading-[1.45] text-[#707070]">
                Terry is NORTH&apos;s male 3D human-like subject teacher character. His profile
                and 3D research assets exist in the repository; live 3D and AI tutor interaction
                remain scheduled for a later milestone.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/brand" className="np-btn np-btn-outline">
                Explore Nova &amp; Brand System
              </Link>
              <Link href="/dashboard" className="np-btn np-btn-quiet">
                Open Demo Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM ECOSYSTEM ROADMAP */}
      <section id="ecosystem" className="bg-[#1d1d1f] py-16 text-white lg:py-[90px]">
        <div className="np-shell">
          <div className="max-w-[680px]">
            <p className="text-[12px] font-semibold tracking-[0.1em] text-[#ff7a6a] uppercase">
              The NORTH Ecosystem
            </p>
            <h2 className="mt-4 text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-[40px]">
              One modular platform. Built step by step.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.47] tracking-[-0.022em] text-white/70">
              We ship honest software: active modules work against real schemas and server checks,
              and upcoming capabilities are clearly marked.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ECOSYSTEM_MODULES.map((mod) => (
              <div
                key={mod.name}
                className="rounded-[24px] border border-white/12 bg-white/[0.04] p-6"
              >
                <p className="text-[12px] font-semibold text-[#ff7a6a]">{mod.status}</p>
                <h3 className="mt-2.5 text-[21px] font-semibold tracking-[-0.015em] text-white">
                  {mod.name}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.45] text-white/70">{mod.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOWNLOAD NORTH CALLOUT */}
      <section id="download-north" className="bg-[#f5f5f7] py-16 lg:py-[90px]">
        <div className="np-shell">
          <div className="rounded-[28px] bg-white p-8 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr_auto]">
              <Image
                src="/icon-192.png"
                alt="NORTH app icon featuring Nova"
                width={112}
                height={112}
                className="h-24 w-24 rounded-[24px] sm:h-28 sm:w-28 sm:rounded-[28px]"
              />
              <div>
                <p className="np-kicker np-kicker-red">Installable Web App</p>
                <h2 className="mt-3 text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#1d1d1f] sm:text-[34px]">
                  Download NORTH on desktop &amp; mobile.
                </h2>
                <p className="mt-2.5 max-w-[580px] text-[15px] leading-[1.47] text-[#707070]">
                  Install NORTH directly to your home screen or desktop with Nova&apos;s app icon
                  and a focused app-shell experience. Use the download guide for device-specific
                  steps and install support.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link href="/download" className="np-btn np-btn-primary">
                  Download NORTH
                </Link>
                <Link href="/preview" className="np-btn np-btn-outline">
                  Launch JAMB Preview
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
