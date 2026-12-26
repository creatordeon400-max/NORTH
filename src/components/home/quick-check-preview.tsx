"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const SAMPLE_OPTIONS = [
  { id: "a", label: "school", isCorrect: false },
  { id: "b", label: "Lagos", isCorrect: true },
  { id: "c", label: "book", isCorrect: false },
  { id: "d", label: "teacher", isCorrect: false },
] as const;

export function QuickCheckPreview() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const selected = SAMPLE_OPTIONS.find((opt) => opt.id === selectedId) ?? null;

  return (
    <div className="rounded-[28px] border border-[#e6e6e8] bg-[#f5f5f7] p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-semibold tracking-[0.06em] text-[#c81e2a] uppercase">
          Interactive Sample · English
        </span>
        <span className="rounded-full bg-white px-3 py-1 text-[12px] font-medium text-[#707070]">
          Try it now
        </span>
      </div>

      <p className="mt-4 text-[21px] font-semibold leading-[1.3] tracking-[-0.015em] text-[#1d1d1f]">
        Which word is a <span className="text-[#c81e2a]">proper noun</span>?
      </p>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="group" aria-label="Sample answer options">
        {SAMPLE_OPTIONS.map((opt, idx) => {
          const isPicked = selectedId === opt.id;
          let state = "default";
          if (selected) {
            if (opt.isCorrect) state = "correct";
            else if (isPicked) state = "incorrect";
            else state = "dim";
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedId(opt.id)}
              aria-pressed={isPicked}
              className="np-option"
              data-state={state}
            >
              <span className="np-option-mark">{String.fromCharCode(65 + idx)}</span>
              <span className="text-[15px] font-medium text-[#1d1d1f]">{opt.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
      {selected ? (
        <motion.div
          key={selected.id}
          role="status"
          aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 1 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={[
            "mt-5 rounded-[20px] border p-4 text-[14px] leading-[1.47]",
            selected.isCorrect
              ? "border-[#1f7a55]/30 bg-[#eaf5ef] text-[#1d1d1f]"
              : "border-[#c81e2a]/30 bg-[#fdecee] text-[#1d1d1f]",
          ].join(" ")}
        >
          <p className="font-semibold">
            {selected.isCorrect
              ? "Correct — Lagos names a specific place."
              : "Not quite — Lagos is the proper noun here."}
          </p>
          <p className="mt-1 text-[#707070]">
            Proper nouns name one specific person, place or organisation and start with a capital
            letter. Full database-graded checks run inside the JAMB Preview.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link href="/preview/learn/english" className="np-link inline-flex items-center gap-1.5 text-[14px]">
              Open full English lessons
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#707070] underline underline-offset-4 hover:text-[#1d1d1f]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset sample
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.p key="hint" initial={reduce?false:{opacity:0}} animate={{opacity:1}} exit={reduce?{opacity:1}:{opacity:0}} className="mt-4 text-[13px] text-[#707070]">
          Select an option above to preview how NORTH turns every check into immediate explanation.
        </motion.p>
      )}
      </AnimatePresence>
    </div>
  );
}
