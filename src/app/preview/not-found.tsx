import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/preview/icons";

export default function PreviewNotFound() {
  return (
    <section className="bg-[#f5f5f7] py-20 sm:py-28">
      <div className="np-shell">
        <div className="np-rise mx-auto max-w-[720px] rounded-[28px] border border-[#e6e6e8] bg-white p-7 sm:p-10">
          <p className="np-kicker np-kicker-red">404 · Preview page not found</p>
          <h1 className="np-heading mt-4">
            This page isn&apos;t part of the preview.
          </h1>
          <p className="mt-4 max-w-[540px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
            The subject, topic, lesson or page you asked for is not available in the seeded
            pilot content. Head back to the learning hub to see what is published now.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/preview/learn" className="np-btn np-btn-primary">
              Open learning hub
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link href="/preview" className="np-btn np-btn-outline">
              <ArrowLeftIcon className="h-4 w-4" />
              Back to welcome
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
