"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NorthMark } from "@/components/ui/north-mark";
import { siteConfig } from "@/config/site";

type MobileNavDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

const NAV_ITEMS: { href: string; label: string; note: string }[] = [
  { href: "/learn", label: "Learn", note: "Subjects and lessons" },
  { href: "/dashboard", label: "Dashboard", note: "Your next step" },
  { href: "/#how-it-works", label: "How it works", note: "The NORTH method" },
];

export function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu" id="mobile-nav">
      <button
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
        aria-label="Close menu"
        onClick={onClose}
        tabIndex={-1}
      />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-[22rem] flex-col border-l border-border bg-background shadow-[var(--shadow-float)]">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <NorthMark className="h-9 w-9 shrink-0" />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-lg font-bold tracking-[-0.02em] text-foreground">{siteConfig.name}</span>
              <span className="mt-1 text-[0.58rem] font-semibold tracking-[0.18em] text-foreground-subtle uppercase">Beyond Learning</span>
            </span>
          </div>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-surface-muted"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-4 py-5" aria-label="Mobile">
          <p className="px-3 pb-3 text-[10px] font-semibold tracking-[0.18em] text-foreground-subtle uppercase">Navigate</p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={[
                      "flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 transition-colors duration-150",
                      active ? "bg-north-red-soft text-north-red" : "text-foreground hover:bg-surface-muted",
                    ].join(" ")}
                    aria-current={active && !item.href.startsWith("/#") ? "page" : undefined}
                  >
                    <span>
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span className={`mt-0.5 block text-[11px] ${active ? "text-north-red/70" : "text-foreground-muted"}`}>{item.note}</span>
                    </span>
                    <svg className="h-4 w-4 shrink-0 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border px-5 py-5">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--gradient-red)] px-5 py-3.5 text-sm font-semibold text-white shadow-[var(--shadow-glow)]"
          >
            Start learning
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <p className="mt-4 text-center text-[11px] leading-5 text-foreground-subtle">
            A calm, focused space for JAMB, WAEC &amp; NECO.
          </p>
        </div>
      </div>
    </div>
  );
}
