import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@/components/preview/icons";
import { PracticeSession } from "@/components/preview/practice-session";
import { getSubjectPractice } from "@/modules/learning";
import { assertPreviewMode } from "../../preview-mode";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ subject: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  assertPreviewMode();
  const { subject: subjectSlug } = await params;
  const practice = await getSubjectPractice(subjectSlug);
  return { title: practice ? `${practice.subject.name} practice` : "Practice not found" };
}

export default async function PreviewSubjectPracticePage({ params }: PageProps) {
  assertPreviewMode();
  const { subject: subjectSlug } = await params;
  const practice = await getSubjectPractice(subjectSlug);
  if (!practice) notFound();

  return (
    <div className="bg-white">
      <section className="np-shell pb-8 pt-6 sm:pb-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[12px] leading-[1.5] text-[#707070]">
          <Link href="/preview/practice" className="rounded-[10px] transition-colors hover:text-[#1d1d1f]">
            Practice hub
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#1d1d1f]">{practice.subject.name}</span>
        </nav>

        <div className="np-rise mt-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="np-kicker np-kicker-red">Subject practice</p>
            <h1 className="np-heading mt-3">{practice.subject.name} checks</h1>
            <p className="mt-3 max-w-[620px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#707070]">
              Work through each check one at a time. Your answer is sent to the server for
              grading, then you will see the explanation before moving on.
            </p>
          </div>
          <Link href={`/preview/learn/${practice.subject.slug}`} className="np-btn np-btn-outline shrink-0 self-start lg:self-auto">
            <ArrowLeftIcon className="h-4 w-4" />
            Subject overview
          </Link>
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-6 sm:py-9 lg:py-10">
        <div className="np-shell">
          <PracticeSession
            subject={practice.subject}
            lessonCount={practice.lessonCount}
            questions={practice.questions}
          />
        </div>
      </section>
    </div>
  );
}
