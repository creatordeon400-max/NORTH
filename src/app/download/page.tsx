import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { InstallNorthPanel } from "@/components/pwa/install-north-panel";

export const metadata: Metadata = {
  title: "Download NORTH",
  description:
    "Install NORTH on your phone or desktop for a focused JAMB, WAEC and NECO learning experience with the Nova app icon.",
};

export default function DownloadPage() {
  return (
    <div className="bg-white text-[#1d1d1f]">
      <section className="np-shell pb-12 pt-12 sm:pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="np-kicker np-kicker-red">Download NORTH</p>
            <h1 className="np-display mt-4 max-w-[760px]">
              NORTH, right where you study.
            </h1>
            <p className="mt-5 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070] sm:text-[20px]">
              Install the NORTH web app on your phone, tablet, or desktop. You get the Nova icon,
              a clean app window, and fast access to JAMB preview lessons and practice.
            </p>

            <div className="mt-8 flex items-center gap-4 rounded-[24px] border border-[#e6e6e8] bg-[#fafafc] p-5">
              <Image
                src="/icon-192.png"
                alt="NORTH app icon"
                width={80}
                height={80}
                className="h-20 w-20 rounded-[20px]"
              />
              <div>
                <p className="text-[17px] font-semibold text-[#1d1d1f]">NORTH</p>
                <p className="text-[14px] text-[#707070]">Beyond Learning</p>
                <p className="mt-1 text-[12px] font-medium text-[#c81e2a]">
                  PWA install · Nova icon · Free
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/preview" className="np-btn np-btn-primary">
                Open JAMB Preview
              </Link>
              <Link href="/brand" className="np-btn np-btn-outline">
                See Nova &amp; brand
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] bg-[#f5f5f7] p-6 sm:p-8">
            <InstallNorthPanel />
          </div>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-14">
        <div className="np-shell">
          <div className="max-w-[700px]">
            <p className="np-kicker np-kicker-red">What you get</p>
            <h2 className="np-heading mt-3 text-[#1d1d1f]">A focused install, not a noisy app.</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Nova on your home screen",
                text: "The official NORTH app icon uses Nova so the install feels unmistakably NORTH.",
              },
              {
                title: "Fast return to learning",
                text: "Launch directly into NORTH without digging through browser tabs.",
              },
              {
                title: "Built on the real web app",
                text: "The same Next.js NORTH experience you use in the browser, with no separate store download required.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-[24px] bg-white p-6">
                <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.47] text-[#707070]">{item.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[13px] leading-[1.5] text-[#707070]">
            Note: full offline lesson caching is not enabled in this checkpoint. NORTH install and
            app-shell registration are active; content still loads from the running NORTH server.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
