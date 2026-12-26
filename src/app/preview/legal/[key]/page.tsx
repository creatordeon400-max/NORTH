import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLegalDocument } from "@/modules/legal";
import { assertPreviewMode } from "../../preview-mode";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  assertPreviewMode();
  const { key } = await params;
  const detail = await getLegalDocument(key);
  return { title: detail ? detail.document.title : "Legal document not found" };
}

export default async function PreviewLegalDetailPage({ params }: PageProps) {
  assertPreviewMode();
  const { key } = await params;
  const detail = await getLegalDocument(key);
  if (!detail) notFound();

  const { document, versions } = detail;
  const latestVersion = versions.length > 0 ? versions[versions.length - 1] : null;

  return (
    <div className="bg-white">
      <section className="np-shell pb-10 pt-7 sm:pb-12 sm:pt-9">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[12px] leading-[1.4] text-[#707070]"
        >
          <Link
            href="/preview/legal"
            className="rounded-[10px] transition-colors hover:text-[#1d1f1f]"
          >
            Legal documents
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#1d1f1f]">{document.key}</span>
        </nav>

        <p className="np-kicker np-kicker-red">Legal document · {document.key}</p>
        <h1 className="np-heading mt-4">{document.title}</h1>
        <p className="mt-4 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
          This document is a draft. It is not yet approved or published, so it cannot be
          accepted or enforced.
        </p>
      </section>

      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell">
          <p className="np-kicker">Versions</p>
          <h2 className="np-subheading mt-3">Version history.</h2>

          <div className="mt-8 grid gap-5">
            {versions.map((version) => (
              <article
                key={version.id}
                className="rounded-[28px] border border-[#d6d6d6] bg-white p-6 sm:p-8"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[12px] font-semibold leading-none tracking-[0.08em] text-[#86868b] tabular-nums">
                      Version {version.version}
                    </p>
                    <p className="mt-2 text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-[#1d1f1f]">
                      v{version.version}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium leading-none text-[#707070]">
                    <span
                      className={[
                        "rounded-full border px-3 py-1.5",
                        version.status === "published"
                          ? "border-[#0a9d58] bg-[#e6f7ee] text-[#0a9d58]"
                          : "border-[#c81e2a] bg-[#fff5f5] text-[#c81e2a]",
                      ].join(" ")}
                    >
                      {version.status}
                    </span>
                    <span>Created {version.createdAt.toISOString().slice(0, 10)}</span>
                  </div>
                </div>

                <pre className="mt-6 overflow-x-auto rounded-[20px] bg-[#fafafc] p-5 text-[13px] leading-[1.6] text-[#1d1f1f]">
                  {version.bodyMd}
                </pre>
              </article>
            ))}
          </div>

          {latestVersion && (
            <div className="mt-8 max-w-[620px] rounded-[28px] border border-[#d6d6d6] bg-[#fafafc] p-6">
              <p className="text-[12px] font-semibold tracking-[0.08em] text-[#86868b] uppercase">
                Current status
              </p>
              <p className="mt-2 text-[14px] leading-[1.5] tracking-[-0.016em] text-[#707070]">
                The latest version is still a draft. Draft versions cannot be accepted;
                acceptance requires a published version, and public registration remains
                closed.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
