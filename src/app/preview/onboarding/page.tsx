import type { Metadata } from "next";
import { OnboardingForm } from "@/components/preview/onboarding-form";
import { assertPreviewMode } from "../preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Student setup" };

const NEXT_STEPS = [
  "Name your study space in this browser",
  "Choose your JAMB subject set",
  "Open a dashboard built from your choices",
] as const;

export default function PreviewOnboardingPage() {
  assertPreviewMode();

  return (
    <div className="bg-white">
      <section className="bg-[#f5f5f7] py-12 sm:py-16 lg:py-20">
        <div className="np-shell grid gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-16">
          <aside className="np-rise">
            <p className="np-kicker np-kicker-red">Student setup · Step 1 of 2</p>
            <h1 className="np-heading mt-5 max-w-[440px]">
              Let&apos;s set up your learning space.
            </h1>
            <p className="mt-5 max-w-[430px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              Tell NORTH who you are and what you are preparing for. This preview keeps your
              answers in this browser only.
            </p>

            <div className="mt-9 border-t border-[#d6d6d6] pt-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#86868b]">
                What happens next
              </p>
              <ul className="mt-4 space-y-3">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-[#1d1d1f]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#d6d6d6] bg-white text-[10px] font-semibold text-[#707070] tabular-nums">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9 rounded-[28px] border border-[#e6e6e8] bg-white p-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#c81e2a]">
                Preview boundary
              </p>
              <p className="mt-2 text-[14px] leading-[1.5] tracking-[-0.016em] text-[#707070]">
                Real NORTH accounts are not open yet. This flow is a read-only, dev-only
                sandbox for reviewing the student experience.
              </p>
            </div>
          </aside>

          <OnboardingForm />
        </div>
      </section>
    </div>
  );
}
