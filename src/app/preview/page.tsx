import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/preview/icons";
import { MagneticLink } from "@/components/preview/magnetic-link";
import { NorthMotionMark } from "@/components/preview/north-motion-mark";
import { getLearningCounts } from "@/modules/learning";
import { assertPreviewMode } from "./preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Welcome" };

const JOURNEY_STEPS = [
  {
    number: "01",
    title: "Set up your profile",
    body: "Tell NORTH what to call you, your exam year and what you want to focus on.",
    href: "/preview/onboarding",
    cta: "Set up profile",
  },
  {
    number: "02",
    title: "Build your JAMB set",
    body: "English stays required. Choose the subjects you want in this preview.",
    href: "/preview/jamb-setup",
    cta: "Choose subjects",
  },
  {
    number: "03",
    title: "Learn by topic",
    body: "Read clear lesson notes, then check your understanding step by step.",
    href: "/preview/learn",
    cta: "Open learning hub",
  },
  {
    number: "04",
    title: "Practise with feedback",
    body: "Every answer is graded on the server, with an explanation and a hint.",
    href: "/preview/practice",
    cta: "Start practice",
  },
] as const;

const TRUST_NOTES = [
  {
    number: "01",
    title: "Real seeded content",
    body: "Subjects, topics, lessons and questions are read from the local PostgreSQL database seeded with NORTH's pilot materials. Nothing here is invented marketing copy.",
  },
  {
    number: "02",
    title: "Server-side grading",
    body: "The browser never receives an answer key. It submits the chosen option to a development-only server action, which checks it against the database and returns feedback.",
  },
  {
    number: "03",
    title: "Browser-local progress",
    body: "Your name, subject choices, completed lessons and answers stay in this browser's localStorage. No account, session or progress row is written to the server.",
  },
] as const;

function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default async function PreviewWelcomePage() {
  assertPreviewMode();
  const counts = await getLearningCounts();

  return (
    <div className="bg-white">
      <section className="np-shell pb-2 pt-10 text-center sm:pt-16 lg:pt-20">
        <div className="np-rise flex flex-col items-center">
          <NorthMotionMark />
          <p className="mt-3 text-[17px] font-semibold leading-none tracking-[-0.015em] text-[#1d1d1f] sm:text-[21px]">
            NORTH Student Preview
          </p>
        </div>
        <p className="np-rise np-delay-1 mt-3 inline-flex items-center gap-2 text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-[#707070]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#c81e2a]" aria-hidden="true" />
          JAMB focus · Development build
        </p>

        <h1 className="np-display np-rise np-delay-1 mx-auto mt-6 max-w-[980px]">
          Master the exam.
          <br />
          <span className="text-[#c81e2a]">Keep your edge.</span>
        </h1>

        <p className="np-rise np-delay-2 mx-auto mt-6 max-w-[660px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070] sm:text-[20px]">
          A calm, focused JAMB study experience: clear explanations, honest feedback and a
          next step you can always see. Walk the full journey below.
        </p>

        <div className="np-rise np-delay-3 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <MagneticLink
            href="/preview/onboarding"
            className="np-btn np-btn-primary np-btn-lg w-full sm:w-auto"
          >
            Start the walkthrough
            <ArrowRightIcon className="h-4 w-4" />
          </MagneticLink>
          <Link href="/preview/learn" className="np-btn np-btn-outline np-btn-lg w-full sm:w-auto">
            Browse subjects
          </Link>
        </div>
        <p className="np-rise np-delay-4 mt-4 text-[12px] leading-[1.5] tracking-[-0.01em] text-[#86868b]">
          Dev-only preview · No account needed · Progress stays in this browser
        </p>
      </section>

      <section
        aria-label="NORTH student key art"
        className="np-shell relative mt-6 sm:mt-8"
      >
        <div className="relative mx-auto w-full max-w-[880px]">
          <span className="absolute left-1/2 top-8 -z-0 hidden h-[76%] w-px -translate-x-1/2 bg-[#f0f0f2] lg:block" aria-hidden="true" />
          <Image
            src="/north-student.png"
            alt="NORTH student guide in a red-trimmed hoodie and headphones, studying on a tablet"
            width={1312}
            height={1199}
            priority
            sizes="(max-width: 1024px) 100vw, 880px"
            className="relative z-0 h-auto w-full select-none mix-blend-multiply"
          />
        </div>

        <div className="np-rise np-delay-3 relative z-10 mx-auto -mt-5 flex w-[calc(100%-2rem)] max-w-[780px] flex-col gap-4 rounded-[28px] border border-[#d6d6d6] bg-white p-5 sm:-mt-10 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-[#707070]">
              Pilot content connected to PostgreSQL
            </p>
            <p className="mt-1 text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-[#1d1d1f] tabular-nums">
              {pluralize(counts.subjects, "subject")} · {pluralize(counts.topics, "topic")} ·{" "}
              {pluralize(counts.lessons, "lesson")} · {pluralize(counts.questions, "question")}
            </p>
          </div>
          <MagneticLink href="/preview/onboarding" className="np-btn np-btn-primary shrink-0">
            Start with your profile
            <ArrowRightIcon className="h-4 w-4" />
          </MagneticLink>
        </div>
      </section>

      <section className="mt-20 bg-[#f5f5f7] py-16 sm:mt-24 sm:py-20 lg:py-[90px]">
        <div className="np-shell">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="np-kicker np-kicker-red">The student journey</p>
              <h2 className="np-heading mt-4 max-w-[640px]">
                From setup to a correct answer, end to end.
              </h2>
            </div>
            <Link
              href="/preview/dashboard"
              className="np-link shrink-0 self-start text-[15px] sm:self-auto"
            >
              Open your dashboard
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((step, index) => (
              <Link
                key={step.href}
                href={step.href}
                className={[
                  "np-card np-card-interactive group flex min-h-[268px] flex-col p-7",
                  index === 0 ? "np-rise" : index === 1 ? "np-rise np-delay-1" : index === 2 ? "np-rise np-delay-2" : "np-rise np-delay-3",
                ].join(" ")}
              >
                <span className="text-[12px] font-semibold leading-none tracking-[0.08em] text-[#c81e2a] tabular-nums">
                  {step.number}
                </span>
                <h3 className="np-title mt-5 text-[#1d1d1f]">{step.title}</h3>
                <p className="mt-2.5 text-[14px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                  {step.body}
                </p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[14px] font-medium leading-[1.43] tracking-[-0.016em] text-[#1d1d1f]">
                  {step.cta}
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-[90px]">
        <div className="np-shell grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <p className="np-kicker np-kicker-red">About this preview</p>
            <h2 className="np-heading mt-4 max-w-[480px]">
              A serious preview, not a mock-up.
            </h2>
            <p className="mt-5 max-w-[440px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              This build is a development-only walkthrough of NORTH&apos;s JAMB student
              experience. It is honest about what exists today and keeps the data boundary
              strict.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/preview/onboarding" className="np-btn np-btn-ink">
                Begin setup
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/preview/learn/english/grammar/introduction-to-nouns"
                className="np-link text-[14px]"
              >
                Jump into a lesson
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="border-t border-[#e6e6e8]">
            {TRUST_NOTES.map((note) => (
              <article
                key={note.number}
                className="grid gap-3 border-b border-[#e6e6e8] py-6 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-5"
              >
                <span className="text-[12px] font-semibold leading-[1.33] tracking-[0.08em] text-[#c81e2a] tabular-nums">
                  {note.number}
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-[#1d1d1f]">
                    {note.title}
                  </h3>
                  <p className="mt-2 max-w-[560px] text-[15px] leading-[1.47] tracking-[-0.016em] text-[#707070]">
                    {note.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
