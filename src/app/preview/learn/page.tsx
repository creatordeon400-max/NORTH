import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/preview/icons";
import { LearnGrid } from "@/components/preview/learn-grid";
import { listSubjectSummaries } from "@/modules/learning";
import { assertPreviewMode } from "../preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Learning hub" };

export default async function PreviewLearnPage() {
  assertPreviewMode();
  const subjects = await listSubjectSummaries();

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-10 sm:pb-12 sm:pt-14">
        <p className="np-kicker np-kicker-red">The learning hub</p>
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="np-heading max-w-[620px]">Choose what to master next.</h1>
            <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              Every subject below is read from PostgreSQL. Open one to see its topics,
              lessons and server-graded questions.
            </p>
          </div>
          <Link href="/preview/practice" className="np-link shrink-0 self-start text-[14px] lg:self-auto">
            Go straight to practice
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-10 sm:py-14 lg:py-16">
        <div className="np-shell">
          <LearnGrid subjects={subjects} />
        </div>
      </section>
    </div>
  );
}
