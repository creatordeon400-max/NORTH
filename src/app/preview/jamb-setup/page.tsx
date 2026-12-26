import type { Metadata } from "next";
import { JambSubjectForm } from "@/components/preview/jamb-subject-form";
import { listSubjectSummaries } from "@/modules/learning";
import { assertPreviewMode } from "../preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "JAMB setup" };

export default async function PreviewJambSetupPage() {
  assertPreviewMode();
  const subjects = await listSubjectSummaries();

  const options = subjects.map((subject) => ({
    slug: subject.slug,
    name: subject.name,
    description: subject.description,
    colorToken: subject.colorToken,
  }));

  return (
    <div className="bg-white">
      <section className="bg-white pb-8 pt-10 sm:pb-10 sm:pt-14">
        <div className="np-shell">
          <div className="max-w-[760px]">
            <p className="np-kicker np-kicker-red">JAMB setup · Step 2 of 2</p>
            <h1 className="np-heading mt-4">
              Choose the subjects you&apos;re preparing for.
            </h1>
            <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              English is required for JAMB. Add the pilot subjects you want to study now;
              the content structure grows as more of the syllabus is authored.
            </p>
            <div className="np-segment-track mt-6 max-w-[280px]" aria-hidden="true">
              <span className="np-segment" data-filled="true" />
              <span className="np-segment" data-filled="true" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-10 sm:py-14 lg:py-16">
        <div className="np-shell">
          <JambSubjectForm subjects={options} />
        </div>
      </section>
    </div>
  );
}
