"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { NovaMark } from "@/components/layout/logo";
import { SessionNav } from "@/components/layout/session-nav";

type NavItem = { href: string; label: string };

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/learn", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/preview", label: "JAMB Preview" },
];

export function SiteHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Preview routes render their own dedicated product-local chrome.
  if (pathname.startsWith("/preview")) {
    return null;
  }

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
            <NovaMark
              size={38}
              alt=""
              className="h-[38px] w-[38px] shrink-0 rounded-[11px] shadow-[0_1px_2px_rgba(29,29,31,0.12)] transition-transform duration-200 group-hover:scale-[1.03]"
            />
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
          <SessionNav />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/brand"
            className="hidden items-center gap-2 rounded-full border border-[#e6e6e8] bg-[#fafafc] px-2.5 py-1 text-[12px] font-medium text-[#1d1d1f] transition-colors hover:border-[#86868b] lg:inline-flex"
          >
            <NovaMark size={20} alt="" className="h-5 w-5 rounded-[6px]" />
            Nova
          </Link>
          <Link
            href="/download"
            className="hidden items-center gap-2 rounded-full bg-[#c81e2a] px-4 py-2 text-[12px] font-medium leading-[1.33] tracking-[-0.01em] text-white transition-colors duration-150 hover:bg-[#a51720] sm:inline-flex"
          >
            Download NORTH
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-surface-muted md:hidden"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <MobileNavDrawer isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      </div>
    </header>
  );
}
