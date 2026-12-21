import Link from "next/link";
import { NorthMark } from "@/components/ui/north-mark";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#e35b66_30%,#e35b66_70%,transparent)]" aria-hidden="true" />
      <div className="container-shell py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3" aria-label="NORTH home">
              <NorthMark className="h-10 w-10 shrink-0" />
              <span className="flex flex-col leading-none">
                <span className="font-serif text-2xl font-bold tracking-[-0.02em] text-white">{siteConfig.name}</span>
                <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.2em] text-paper/45 uppercase">Beyond Learning</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-paper/60">
              A calm, serious learning platform built to help students understand deeply,
              practice with purpose, and show up ready for the exams that matter.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-paper/60 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-north-rose" aria-hidden="true" />
              Made for JAMB · WAEC · NECO
            </div>
          </div>

          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-paper/40 uppercase">Platform</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/learn" className="text-paper/65 transition-colors hover:text-white">Learn</Link></li>
              <li><Link href="/dashboard" className="text-paper/65 transition-colors hover:text-white">Dashboard</Link></li>
              <li><Link href="/#how-it-works" className="text-paper/65 transition-colors hover:text-white">How it works</Link></li>
              <li><Link href="/#experience" className="text-paper/65 transition-colors hover:text-white">The experience</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-paper/40 uppercase">Subjects</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/learn/english" className="text-paper/65 transition-colors hover:text-white">English</Link></li>
              <li><Link href="/learn/mathematics" className="text-paper/65 transition-colors hover:text-white">Mathematics</Link></li>
              <li><Link href="/learn/biology" className="text-paper/65 transition-colors hover:text-white">Biology</Link></li>
              <li><Link href="/learn/chemistry" className="text-paper/65 transition-colors hover:text-white">Chemistry</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-paper/40 uppercase">The promise</p>
            <ul className="mt-4 space-y-3 text-sm text-paper/65">
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-north-rose" aria-hidden="true" />Clear explanations</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-north-rose" aria-hidden="true" />Practice that teaches</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-north-rose" aria-hidden="true" />Reviews at the right time</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-north-rose" aria-hidden="true" />Calm, focused design</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-paper/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 NORTH. Beyond Learning.</p>
          <p>Preview build. Demonstration content only.</p>
        </div>
      </div>
    </footer>
  );
}
