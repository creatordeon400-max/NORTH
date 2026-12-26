import type { Metadata } from "next";
import Link from "next/link";
import { listLegalDocuments } from "@/modules/legal";
import { assertPreviewMode } from "../preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Legal documents" };

export default async function PreviewLegalPage() {
  assertPreviewMode();

  const documents = await listLegalDocuments();

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-7 sm:pb-12 sm:pt-9">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[12px] leading-[1.4] text-[#707070]"
        >
          <Link
            href="/preview"
            className="rounded-[10px] transition-colors hover:text-[#1d1f1f]"
          >
            Preview
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1d1f1f]">Legal documents</span>
        </nav>

        <p className="np-kicker np-kicker-red">Legal foundation</p>
        <h1 className="np-heading mt-4">Legal documents</h1>
        <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
          Versioned legal documents read from the database. Every document is currently a
          draft, so none of them is enforceable.
        </p>
      </section>

      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell">
          <div className="grid gap-5">
            {documents.map((doc) => (
              <Link
                key={doc.id}
                href={`/preview/legal/${doc.key}`}
                className="group flex flex-col gap-4 rounded-[28px] border border-[#d6d6d6] bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
              >
                <div>
                  <p className="text-[12px] font-semibold leading-none tracking-[0.08em] text-[#86868b] tabular-nums">
                    {doc.key}
                  </p>
                  <h2 className="np-title mt-2 text-[#1d1f1f]">{doc.title}</h2>
                  <p className="mt-2 text-[14px] leading-[1.5] tracking-[-0.016em] text-[#707070]">
                    {doc.versionCount} version{doc.versionCount === 1 ? "" : "s"}
                    {doc.latestVersion !== null ? ` · latest v${doc.latestVersion}` : " · no versions yet"}
                  </p>
                </div>
                <span className="shrink-0 self-start rounded-full border border-[#c81e2a] bg-[#fff5f5] px-3 py-1.5 text-[12px] font-semibold leading-none tracking-[0.02em] text-[#c81e2a]">
                  Draft
                </span>
              </Link>
            ))}
          </div>

          <p className="mt-8 max-w-[620px] text-[14px] leading-[1.5] tracking-[-0.016em] text-[#707070]">
            Acceptance records and optional processing consent / cookie preference rows
            are foundation only. They are created only once a version is published, and
            public registration remains closed.
          </p>
        </div>
      </section>
    </div>
  );
}
