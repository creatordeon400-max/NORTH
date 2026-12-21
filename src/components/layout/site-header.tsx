"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NorthMark } from "@/components/ui/north-mark";
import { siteConfig } from "@/config/site";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";

type NavItem = { href: string; label: string };

const NAV_ITEMS: NavItem[] = [
  { href: "/learn", label: "Learn" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/#how-it-works", label: "How it works" },
];

export function SiteHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/88 backdrop-blur-xl supports-[backdrop-filter]:bg-background/78">
      <div className="container-shell flex items-center justify-between gap-4 py-3.5">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 rounded-md text-foreground"
            aria-label="NORTH home"
          >
            <NorthMark className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[1.2rem] font-bold tracking-[-0.02em] text-foreground">
                {siteConfig.name}
              </span>
              <span className="mt-1 text-[0.58rem] font-semibold tracking-[0.2em] text-foreground-subtle uppercase">
                Beyond Learning
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
                    active ? "text-foreground" : "text-foreground-muted hover:text-foreground",
                  ].join(" ")}
                  aria-current={active && !item.href.startsWith("/#") ? "page" : undefined}
                >
                  {item.label}
                  {active && !item.href.startsWith("/#") && (
                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-north-red" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-foreground-muted uppercase lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Preview
          </span>
          <Link
            href="/dashboard"
            className="hidden items-center gap-2 rounded-full bg-[var(--gradient-red)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-glow)] transition-all duration-200 hover:brightness-[1.06] sm:inline-flex"
          >
            Start learning
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-surface-muted md:hidden"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>

        <MobileNavDrawer isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      </div>
    </header>
  );
}
