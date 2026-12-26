import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NorthMark } from "@/components/ui/north-mark";
import { Logo } from "@/components/layout/logo";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Brand Identity & Nova",
  description:
    "Official NORTH brand identity: Nova mascot, app icons, ascending N symbol, wordmark, and light-gallery colour system.",
};

const BRAND_COLORS = [
  { name: "NORTH Red", hex: "#c81e2a", role: "Primary brand accent & app icon", darkText: false },
  { name: "Deep NORTH Red", hex: "#a51720", role: "Hover states & deep accent", darkText: false },
  { name: "Ink", hex: "#1d1d1f", role: "Primary headlines & ink surfaces", darkText: false },
  { name: "Gallery White", hex: "#ffffff", role: "Primary editorial canvas", darkText: true },
  { name: "Studio Mist", hex: "#f5f5f7", role: "Secondary section bands & cards", darkText: true },
] as const;

export default function BrandShowcasePage() {
  return (
    <div className="bg-white text-[#1d1d1f]">
      {/* Header band */}
      <section className="np-shell pb-12 pt-12 sm:pt-16">
        <p className="np-kicker np-kicker-red">NORTH Brand System · Checkpoint A</p>
        <h1 className="np-display mt-4 max-w-[820px]">
          Meet Nova and the <span className="text-[#c81e2a]">NORTH</span> identity.
        </h1>
        <p className="mt-5 max-w-[660px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
          Built on a crisp light-gallery canvas in Gallery White, Studio Mist, Ink and NORTH Red,
          anchored by Nova — our official mascot and character app icon.
        </p>
      </section>

      {/* Primary App Icon & Small Sizes */}
      <section className="bg-[#f5f5f7] py-16 lg:py-[90px]">
        <div className="np-shell">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="np-kicker np-kicker-red">App Icon Suite</p>
              <h2 className="np-heading mt-3">Primary &amp; small-size icons</h2>
            </div>
            <span className="text-[14px] text-[#707070]">
              PWA 512px · 192px · Apple Touch 180px · Favicon 32px / 16px
            </span>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Primary App Icon card */}
            <div className="rounded-[28px] bg-white p-7 sm:p-9">
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#707070] uppercase">
                Primary App Icon (Nova + NORTH Mark)
              </p>
              <div className="mt-6 flex flex-wrap items-end gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src="/brand/north-app-icon-512.png"
                    alt="NORTH primary app icon at 160px"
                    width={160}
                    height={160}
                    className="h-40 w-40 rounded-[36px] object-cover"
                    priority
                  />
                  <span className="text-[12px] text-[#707070]">512px / 192px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src="/brand/north-app-icon-192.png"
                    alt="NORTH primary app icon at 96px"
                    width={96}
                    height={96}
                    className="h-24 w-24 rounded-[22px] object-cover"
                  />
                  <span className="text-[12px] text-[#707070]">96px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src="/brand/north-app-icon-64.png"
                    alt="NORTH primary app icon at 64px"
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-[15px] object-cover"
                  />
                  <span className="text-[12px] text-[#707070]">64px</span>
                </div>
              </div>
              <p className="mt-6 text-[14px] leading-[1.43] text-[#707070]">
                Full-bleed maskable variants (`icon-512.png`, `icon-192.png`, `apple-touch-icon.png`)
                prevent dark corner fringes on iOS, Android, and desktop launchers.
              </p>
            </div>

            {/* Simplified Nova Small Icon card */}
            <div className="rounded-[28px] bg-white p-7 sm:p-9">
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#707070] uppercase">
                Simplified Nova Icon (Small Sizes)
              </p>
              <div className="mt-6 flex flex-wrap items-end gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src="/brand/nova-icon-small.png"
                    alt="Simplified Nova character icon at 120px"
                    width={120}
                    height={120}
                    className="h-[120px] w-[120px] rounded-[28px]"
                  />
                  <span className="text-[12px] text-[#707070]">120px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src="/brand/nova-icon-small-96.png"
                    alt="Simplified Nova character icon at 64px"
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-[15px]"
                  />
                  <span className="text-[12px] text-[#707070]">64px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Logo
                    size={48}
                    alt="Simplified Nova character icon at 48px"
                    className="h-12 w-12 rounded-[11px]"
                  />
                  <span className="text-[12px] text-[#707070]">48px</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Image
                    src="/favicon-32x32.png"
                    alt="NORTH favicon at 32px"
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-[7px]"
                  />
                  <span className="text-[12px] text-[#707070]">32px</span>
                </div>
              </div>
              <p className="mt-6 text-[14px] leading-[1.43] text-[#707070]">
                Close-up framing preserves Nova&apos;s red bow, red-framed glasses, and smile cleanly
                at compact UI badge and dock sizes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Standalone Nova Mascot + NORTH Symbol & Wordmark */}
      <section className="bg-white py-16 lg:py-[90px]">
        <div className="np-shell grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[28px] bg-[#f5f5f7] p-6 sm:p-10">
            <div className="mx-auto max-w-[380px] overflow-hidden rounded-[22px] bg-white p-4">
              <Image
                src="/brand/nova-mascot.png"
                alt="Nova, the official NORTH mascot, wearing red-framed glasses, a red hair ribbon, cream sweater with N emblem, and holding a NORTH notebook"
                width={768}
                height={1024}
                className="h-auto w-full object-contain"
              />
            </div>
          </div>

          <div>
            <p className="np-kicker np-kicker-red">Mascot &amp; Symbol Architecture</p>
            <h2 className="np-heading mt-3">Nova + NORTH Mark</h2>
            <p className="mt-4 text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              Nova is NORTH&apos;s corporate mascot — welcoming students into the platform across
              onboarding, the homepage, and installation flows. She remains distinct from Terry,
              NORTH&apos;s male 3D AI subject tutor.
            </p>

            {/* Symbol Variants */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="flex flex-col items-center gap-2 rounded-[20px] border border-[#e6e6e8] bg-white p-4">
                <NorthMark className="h-12 w-12" variant="default" />
                <span className="text-[12px] font-medium text-[#707070]">Primary Red</span>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-[20px] border border-[#e6e6e8] bg-[#f5f5f7] p-4">
                <NorthMark className="h-12 w-12" variant="light" />
                <span className="text-[12px] font-medium text-[#707070]">Light</span>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-[20px] bg-[#1d1d1f] p-4">
                <NorthMark className="h-12 w-12" variant="dark" />
                <span className="text-[12px] font-medium text-[#d6d6d6]">Dark</span>
              </div>
              <div className="flex flex-col items-center gap-2 rounded-[20px] bg-[#1d1d1f] p-4">
                <NorthMark className="h-12 w-12" variant="mono" />
                <span className="text-[12px] font-medium text-[#d6d6d6]">Mono</span>
              </div>
            </div>

            {/* Wordmarks */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center rounded-[20px] border border-[#e6e6e8] bg-white p-5">
                <Image
                  src="/brand/north-wordmark.svg"
                  alt="NORTH light wordmark"
                  width={200}
                  height={58}
                  className="h-11 w-auto"
                />
              </div>
              <div className="flex items-center rounded-[20px] bg-[#1d1d1f] p-5">
                <Image
                  src="/brand/north-wordmark-dark.svg"
                  alt="NORTH dark wordmark"
                  width={200}
                  height={58}
                  className="h-11 w-auto"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="np-btn np-btn-primary">
                Return to NORTH Home
              </Link>
              <Link href="/preview" className="np-btn np-btn-outline">
                Open JAMB Preview
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Official Palette */}
      <section className="bg-[#f5f5f7] py-14">
        <div className="np-shell">
          <p className="np-kicker np-kicker-red">Colour Tokens</p>
          <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
            Official NORTH palette
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {BRAND_COLORS.map((c) => (
              <div
                key={c.hex}
                className="overflow-hidden rounded-[20px] border border-[#e6e6e8] bg-white"
              >
                <div className="h-20 w-full" style={{ backgroundColor: c.hex }} />
                <div className="p-4">
                  <p className="text-[14px] font-semibold text-[#1d1d1f]">{c.name}</p>
                  <p className="mt-0.5 font-mono text-[12px] text-[#707070]">{c.hex}</p>
                  <p className="mt-2 text-[12px] leading-[1.35] text-[#707070]">{c.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
