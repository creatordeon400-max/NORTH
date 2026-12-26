"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NorthMark } from "@/components/ui/north-mark";
import { resetPreviewState } from "./preview-store";

type NavItem = {
  href: string;
  label: string;
  match: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/preview",
    label: "Welcome",
    match: (pathname) => pathname === "/preview",
  },
  {
    href: "/preview/onboarding",
    label: "Setup",
    match: (pathname) =>
      pathname.startsWith("/preview/onboarding") ||
      pathname.startsWith("/preview/jamb-setup"),
  },
  {
    href: "/preview/dashboard",
    label: "Dashboard",
    match: (pathname) => pathname.startsWith("/preview/dashboard"),
  },
  {
    href: "/preview/learn",
    label: "Learn",
    match: (pathname) => pathname.startsWith("/preview/learn"),
  },
  {
    href: "/preview/practice",
    label: "Practice",
    match: (pathname) => pathname.startsWith("/preview/practice"),
  },
  {
    href: "/preview/legal",
    label: "Legal",
    match: (pathname) => pathname.startsWith("/preview/legal"),
  },
];

function navLinkClass(active: boolean, compact = false): string {
  return [
    "inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap transition-colors duration-150",
    compact ? "px-2.5 py-1.5 text-[12px] font-medium" : "px-3.5 py-1.5 text-[12px] font-medium",
    active
      ? "border border-[#d6d6d6] bg-white text-[#1d1d1f]"
      : "border border-transparent text-[#707070] hover:bg-white/70 hover:text-[#1d1d1f]",
  ].join(" ");
}

export function PreviewHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#d6d6d6] bg-white/92 backdrop-blur-xl">
      <div className="border-b border-[#e6e6e8] bg-[#fafafc]">
        <div className="np-shell flex h-9 items-center justify-between gap-4 text-[11px] font-medium leading-none tracking-[-0.01em] text-[#707070]">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c81e2a]" aria-hidden="true" />
            NORTH Student Preview
          </span>
          <span className="hidden sm:inline">
            Development only · No account · Saved in this browser
          </span>
          <span className="sm:hidden">Dev only · Local</span>
        </div>
      </div>

      <div className="np-shell flex items-center gap-4 py-3">
        <Link
          href="/preview"
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-[10px]"
          aria-label="NORTH student preview home"
        >
          <NorthMark className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:-rotate-3" />
          <span className="text-[19px] font-semibold leading-none tracking-[-0.02em] text-[#1d1d1f]">
            NORTH
          </span>
          <span className="hidden border-l border-[#e6e6e8] pl-2.5 text-[12px] leading-none text-[#86868b] sm:inline">
            Student preview
          </span>
        </Link>

        <nav
          className="ml-auto hidden items-center gap-0.5 rounded-full border border-[#e6e6e8] bg-[#fafafc] p-1 md:flex"
          aria-label="Preview sections"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={navLinkClass(active)}
                aria-current={
                  active && item.href !== "/preview/onboarding" ? "page" : undefined
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => resetPreviewState()}
          className="ml-auto inline-flex min-h-9 items-center justify-center rounded-full border border-[#86868b] bg-transparent px-3.5 text-[12px] font-medium leading-none text-[#1d1d1f] transition-colors duration-150 hover:border-[#1d1d1f] hover:bg-[#fafafc] active:scale-[0.97] md:ml-0"
          title="Clear your preview profile, subject choices and answers from this browser"
        >
          Reset preview
        </button>
      </div>

      <nav
        className="np-shell np-nav-scroll flex gap-1 overflow-x-auto border-t border-[#e6e6e8] py-2 md:hidden"
        aria-label="Preview sections"
      >
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={navLinkClass(active, true)}
              aria-current={active && item.href !== "/preview/onboarding" ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
