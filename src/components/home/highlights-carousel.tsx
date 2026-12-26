"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type HighlightSlide = {
  id: string;
  kicker: string;
  title: string;
  body: string;
  status: string;
  href: string;
  cta: string;
  visual: "loop" | "jamb" | "nova" | "terry";
};

const SLIDES: HighlightSlide[] = [
  {
    id: "loop",
    kicker: "Learning Loop",
    title: "Explore. Think. Test. Reflect. Adapt.",
    body: "Every lesson follows a five-stage structure so students build real understanding instead of guessing through past questions.",
    status: "Active in JAMB Preview",
    href: "/preview/learn",
    cta: "Explore learning paths",
    visual: "loop",
  },
  {
    id: "jamb",
    kicker: "JAMB · WAEC · NECO",
    title: "Server-graded practice with honest feedback.",
    body: "Pilot English, Mathematics, Biology and Chemistry modules read directly from PostgreSQL and grade every check on the server.",
    status: "PostgreSQL-backed",
    href: "/preview/practice",
    cta: "Try subject practice",
    visual: "jamb",
  },
  {
    id: "nova",
    kicker: "Official Mascot",
    title: "Nova guides every NORTH screen.",
    body: "Designed as a warm, recognizable companion for secondary school learners across web and installable app icons.",
    status: "Official Brand Identity",
    href: "/brand",
    cta: "View brand & icons",
    visual: "nova",
  },
  {
    id: "terry",
    kicker: "AI Tutor Roadmap",
    title: "Terry — 3D subject tutor in development.",
    body: "Terry is NORTH’s separate male 3D human-like teacher character. Local 3D assets exist in research; runtime AI and 3D integration are scheduled for Milestone 5.",
    status: "Planned · Milestone 5",
    href: "/#ecosystem",
    cta: "See platform roadmap",
    visual: "terry",
  },
];

export function HighlightsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = SLIDES[activeIndex];
  const reduce = useReducedMotion();

  function prev() {
    setActiveIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  }

  function next() {
    setActiveIndex((i) => (i + 1) % SLIDES.length);
  }

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="np-kicker np-kicker-red">Get the highlights</p>
          <h2 className="np-heading mt-3 text-[#1d1d1f]">
            Purpose-built for serious learning.
          </h2>
        </div>
        <Link href="/preview" className="np-link shrink-0 text-[17px] font-medium">
          Open JAMB Preview
          <span aria-hidden="true">-&gt;</span>
        </Link>
      </div>

      {/* Feature Media Card */}
      <div className="mt-10 overflow-hidden rounded-[28px] bg-white p-6 sm:p-10 lg:p-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 1 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12"
          >
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[12px] font-semibold tracking-[0.06em] text-[#c81e2a] uppercase">
                {active.kicker}
              </span>
              <span className="text-[12px] font-semibold text-[#b64400]">
                {active.status}
              </span>
            </div>

            <h3 className="mt-4 text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#1d1d1f] sm:text-[40px] sm:leading-[1.05]">
              {active.title}
            </h3>

            <p className="mt-4 max-w-[520px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              {active.body}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={active.href} className="np-btn np-btn-primary">
                {active.cta}
              </Link>
              <span className="text-[12px] font-medium text-[#86868b] tabular-nums">
                {activeIndex + 1} of {SLIDES.length}
              </span>
            </div>
          </div>

          {/* Visual Stage */}
          <div className="rounded-[22px] bg-[#f5f5f7] p-6 sm:p-8">
            {active.visual === "loop" && (
              <div className="space-y-2.5">
                {[
                  { step: "01", name: "Explore", desc: "Read clear, jargon-free explanations." },
                  { step: "02", name: "Think", desc: "Connect rules to real exam questions." },
                  { step: "03", name: "Test", desc: "Submit answers for server-side grading." },
                  { step: "04", name: "Reflect", desc: "Review hints and step-by-step reasoning." },
                  { step: "05", name: "Adapt", desc: "Revisit weak topics before exam day." },
                ].map((item, idx) => (
                  <div
                    key={item.step}
                    className="flex items-center gap-3.5 rounded-[16px] bg-white px-4 py-3"
                  >
                    <span
                      className={[
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums",
                        idx === 0
                          ? "bg-[#c81e2a] text-white"
                          : "bg-[#f5f5f7] text-[#1d1d1f]",
                      ].join(" ")}
                    >
                      {item.step}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#1d1d1f]">{item.name}</p>
                      <p className="text-[12px] text-[#707070]">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {active.visual === "jamb" && (
              <div className="space-y-3">
                <div className="rounded-[18px] bg-white p-5">
                  <p className="text-[12px] font-semibold text-[#c81e2a]">Pilot Subjects</p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {["English", "Mathematics", "Biology", "Chemistry"].map((subject) => (
                      <div
                        key={subject}
                        className="rounded-[12px] border border-[#e6e6e8] bg-[#fafafc] px-3.5 py-2.5 text-[14px] font-semibold text-[#1d1d1f]"
                      >
                        {subject}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[18px] bg-white p-5">
                  <p className="text-[12px] font-semibold text-[#707070]">Server Grading Integrity</p>
                  <p className="mt-1.5 text-[14px] leading-[1.43] text-[#1d1d1f]">
                    Answer keys never leave PostgreSQL. Options are checked through server actions
                    before explanations are revealed.
                  </p>
                </div>
              </div>
            )}

            {active.visual === "nova" && (
              <div className="flex flex-col items-center gap-5 py-2 sm:flex-row sm:justify-center">
                <Image
                  src="/brand/north-app-icon-512.png"
                  alt="NORTH Nova app icon"
                  width={156}
                  height={156}
                  className="h-36 w-36 rounded-[32px] object-cover"
                />
                <div className="max-w-[210px] text-center sm:text-left">
                  <p className="text-[14px] font-semibold text-[#1d1d1f]">Nova · NORTH Mascot</p>
                  <p className="mt-1.5 text-[13px] leading-[1.43] text-[#707070]">
                    Featured on the primary app icon, browser favicons, and student onboarding.
                  </p>
                </div>
              </div>
            )}

            {active.visual === "terry" && (
              <div className="rounded-[18px] bg-[#1d1d1f] p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#ff7a6a]">
                    Milestone 5 · Scheduled
                  </span>
                  <span className="rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] text-white/80">
                    Research GLB Ready
                  </span>
                </div>
                <p className="mt-4 text-[21px] font-semibold leading-[1.2] text-white">
                  Terry — 3D Subject Teacher
                </p>
                <p className="mt-2 text-[14px] leading-[1.45] text-white/75">
                  Terry is a separate male 3D AI tutor being prepared for guided subject help.
                  His profile metadata is seeded; live AI and Three.js runtime integration are not
                  enabled yet.
                </p>
              </div>
            )}
          </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Carousel Playback Track */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous highlight"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6d6d6] bg-white text-[#1d1d1f] transition-colors hover:border-[#1d1d1f]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          className="inline-flex items-center gap-2.5 rounded-[36px] bg-[rgba(210,210,215,0.64)] px-4 py-2.5"
          role="tablist"
          aria-label="Highlight slides"
        >
          {SLIDES.map((slide, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Show highlight ${idx + 1}: ${slide.kicker}`}
                onClick={() => setActiveIndex(idx)}
                className={[
                  "h-2 rounded-full transition-all duration-200",
                  selected ? "w-7 bg-[#1d1d1f]" : "w-2 bg-[rgba(0,0,0,0.36)] hover:bg-[rgba(0,0,0,0.56)]",
                ].join(" ")}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next highlight"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6d6d6] bg-white text-[#1d1d1f] transition-colors hover:border-[#1d1d1f]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
