"use client";

import { useEffect, useRef, useState } from "react";
import { soft } from "@/lib/motion/d3motion-core";

type OdometerStatProps = {
  value: number | null;
  suffix?: string;
  emptyLabel?: string;
  className?: string;
  durationMs?: number;
};

const ROLLING_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/**
 * Odometer-style statistic adapted from the d3motion-pro motion kit: each
 * digit is a fixed-width rolling column driven by the deterministic `soft`
 * curve. Screen readers get the final value immediately; the visual rolls
 * once on mount and whenever the value changes. Reduced-motion users see the
 * final value without a roll.
 */
export function OdometerStat({
  value,
  suffix,
  emptyLabel = "—",
  className,
  durationMs = 760,
}: OdometerStatProps) {
  const target = value === null ? 0 : Math.max(0, Math.round(value));
  const [display, setDisplay] = useState<number>(target);
  const displayRef = useRef<number>(target);
  const lastTargetRef = useRef<number | null>(null);

  useEffect(() => {
    if (value === null) return;

    const from = lastTargetRef.current === null ? 0 : displayRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const apply = (next: number) => {
      displayRef.current = next;
      setDisplay(next);
    };

    raf = requestAnimationFrame((startedAt) => {
      lastTargetRef.current = target;
      if (reducedMotion || from === target) {
        apply(target);
        return;
      }

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / durationMs);
        if (progress >= 1) {
          apply(target);
          return;
        }
        apply(from + (target - from) * soft(progress));
        raf = requestAnimationFrame(tick);
      };

      apply(from);
      raf = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(raf);
  }, [durationMs, target, value]);

  if (value === null) {
    return (
      <span className={className} aria-label={emptyLabel}>
        {emptyLabel}
      </span>
    );
  }

  const text = `${target}${suffix ?? ""}`;
  const digitCount = Math.max(1, String(target).length);
  const clampedDisplay = Math.max(0, display);

  const columns = Array.from({ length: digitCount }, (_, index) => {
    const place = digitCount - 1 - index;
    const placeValue = 10 ** place;
    const base = Math.floor(clampedDisplay / placeValue) % 10;
    const within = clampedDisplay % placeValue;
    // A wheel only rolls during the final unit before its next digit snaps in.
    const roll = Math.max(0, within - (placeValue - 1));
    const position = (base + roll) % 10;
    return { place, position };
  });

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span className="np-odo" aria-hidden="true">
        {columns.map(({ place, position }) => (
          <span key={place} className="np-odo-col">
            <span
              className="np-odo-strip"
              style={{ transform: `translate3d(0, ${-position}em, 0)` }}
            >
              {ROLLING_DIGITS.map((digit, digitIndex) => (
                <span key={`${digit}-${digitIndex}`} className="np-odo-digit">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ))}
        {suffix ? <span className="np-odo-suffix">{suffix}</span> : null}
      </span>
    </span>
  );
}
