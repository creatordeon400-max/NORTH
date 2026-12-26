"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/preview/icons";

export default function PreviewError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Preview route error:", error);
  }, [error]);

  return (
    <section className="bg-[#f5f5f7] py-20 sm:py-28">
      <div className="np-shell">
        <div className="np-rise mx-auto max-w-[720px] rounded-[28px] border border-[#e6e6e8] bg-white p-7 sm:p-10">
          <p className="np-kicker np-kicker-red">Preview interrupted</p>
          <h1 className="np-heading mt-4">Something interrupted this screen.</h1>
          <p className="mt-4 max-w-[540px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
            The preview could not load this view. Your browser-local setup and progress are
            still safe. Try again, or return to the learning hub.
          </p>
          {error.digest && (
            <p className="mt-4 text-[12px] leading-[1.5] tracking-[-0.01em] text-[#86868b]">
              Reference: {error.digest}
            </p>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" onClick={reset} className="np-btn np-btn-primary">
              Try again
            </button>
            <Link href="/preview/learn" className="np-btn np-btn-outline">
              Learning hub
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
