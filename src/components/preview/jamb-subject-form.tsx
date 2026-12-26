"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
} from "@/components/preview/icons";
import {
  savePreviewSubjects,
  useLoadedPreviewState,
  type PreviewProfile,
} from "@/components/preview/preview-store";
import { getJambCourse, recommendedSubjectSlugsForCourse } from "@/lib/jamb-courses";
import { subjectTone } from "@/components/preview/subject-tone";

export type JambSubjectOption = {
  slug: string;
  name: string;
  description: string;
  colorToken: string;
};

type JambSubjectFormProps = {
  subjects: JambSubjectOption[];
};

export function JambSubjectForm({ subjects }: JambSubjectFormProps) {
  const saved = useLoadedPreviewState();
  if (!saved) return <JambSubjectFormShell />;
  return (
    <JambSubjectFormFields
      subjects={subjects}
      initialProfile={saved.profile}
      initialSelectedSlugs={saved.selectedSubjects}
    />
  );
}

function JambSubjectFormShell() {
  return (
    <div
      aria-busy="true"
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start"
    >
      <span className="sr-only">Loading your preview subject choices…</span>
      <div className="rounded-[28px] border border-[#e6e6e8] bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-40 animate-pulse rounded-full bg-[#f5f5f7]" />
          <div className="h-3 w-24 animate-pulse rounded-full bg-[#fafafc]" />
        </div>
        <div className="mt-5 grid gap-3">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[92px] animate-pulse rounded-[20px] border border-[#e6e6e8] bg-[#fafafc]"
            />
          ))}
        </div>
      </div>
      <div className="rounded-[28px] border border-[#d6d6d6] bg-white p-6 sm:p-7">
        <div className="h-3 w-28 animate-pulse rounded-full bg-[#f5f5f7]" />
        <div className="mt-4 h-12 w-36 animate-pulse rounded-full bg-[#fafafc]" />
        <div className="mt-6 h-4 w-full animate-pulse rounded-full bg-[#fafafc]" />
        <div className="mt-3 h-4 w-4/5 animate-pulse rounded-full bg-[#fafafc]" />
        <div className="mt-7 h-11 w-full animate-pulse rounded-full bg-[#f5f5f7]" />
      </div>
    </div>
  );
}

type JambSubjectFormFieldsProps = {
  subjects: JambSubjectOption[];
  initialProfile: PreviewProfile;
  initialSelectedSlugs: string[];
};

function JambSubjectFormFields({
  subjects,
  initialProfile,
  initialSelectedSlugs,
}: JambSubjectFormFieldsProps) {
  const router = useRouter();
  const allSlugs = subjects.map((subject) => subject.slug);
  const requiredSlug =
    subjects.find((subject) => subject.slug === "english")?.slug ?? allSlugs[0] ?? "";
  const course = getJambCourse(initialProfile.course);
  const recommended = recommendedSubjectSlugsForCourse(initialProfile.course).filter((slug) =>
    allSlugs.includes(slug),
  );
  const [selected, setSelected] = useState<string[]>(() => {
    const savedSlugs = initialSelectedSlugs.filter((slug) => allSlugs.includes(slug));
    const base = savedSlugs.length === 0 ? (recommended.length > 0 ? recommended : allSlugs) : savedSlugs;
    return requiredSlug && !base.includes(requiredSlug) ? [requiredSlug, ...base] : base;
  });

  function toggleSubject(slug: string) {
    if (slug === requiredSlug) return;
    setSelected((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
  }

  function handleFinish() {
    const finalSet = allSlugs.filter(
      (slug) => slug === requiredSlug || selected.includes(slug),
    );
    const ensured = requiredSlug && !finalSet.includes(requiredSlug)
      ? [requiredSlug, ...finalSet]
      : finalSet;
    savePreviewSubjects(ensured);
    router.push("/preview/dashboard");
  }

  const orderedSelected = subjects.filter((subject) => selected.includes(subject.slug));
  const displayName = initialProfile.name.trim();

  if (subjects.length === 0) {
    return (
      <div className="rounded-[28px] border border-[#e6e6e8] bg-white px-6 py-14 text-center">
        <p className="text-[17px] font-semibold text-[#1d1d1f]">
          No subjects are available in this preview yet.
        </p>
        <p className="mx-auto mt-2 max-w-[440px] text-[14px] leading-[1.5] text-[#707070]">
          Seed the local database to explore the pilot subjects and lessons.
        </p>
        <Link href="/preview" className="np-btn np-btn-outline mt-6">
          Back to welcome
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="rounded-[28px] border border-[#e6e6e8] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="np-kicker np-kicker-bare">Available pilot subjects</p>
          <span className="text-[12px] font-medium leading-none text-[#86868b] tabular-nums">
            {selected.length} of {subjects.length} selected
          </span>
        </div>

        <div className="mt-5 grid gap-3">
          {subjects.map((subject) => {
            const isRequired = subject.slug === requiredSlug;
            const isSelected = selected.includes(subject.slug);
            const tone = subjectTone(subject.colorToken);
            return (
              <button
                key={subject.slug}
                type="button"
                onClick={() => toggleSubject(subject.slug)}
                aria-pressed={isSelected}
                aria-disabled={isRequired}
                className={[
                  "flex w-full items-start gap-4 rounded-[20px] border p-4 text-left transition-all duration-200 sm:p-5",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c81e2a] focus-visible:ring-offset-2",
                  isSelected
                    ? "border-[#1d1d1f] bg-[#fafafc]"
                    : "border-[#e6e6e8] bg-white hover:border-[#86868b]",
                  isRequired ? "cursor-default" : "active:scale-[0.993]",
                ].join(" ")}
              >
                <span
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold"
                  style={{ backgroundColor: tone.soft, color: tone.accent }}
                  aria-hidden="true"
                >
                  {subject.name.slice(0, 1)}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-[17px] font-semibold leading-[1.3] tracking-[-0.018em] text-[#1d1d1f]">
                      {subject.name}
                    </span>
                    {isRequired && (
                      <span className="text-[12px] font-medium leading-none text-[#c81e2a]">
                        Required for JAMB
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-[13px] leading-[1.45] tracking-[-0.012em] text-[#707070]">
                    {subject.description}
                  </span>
                </span>

                <span
                  className={[
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                    isSelected
                      ? "border-[#1d1d1f] bg-[#1d1d1f] text-white"
                      : "border-[#d6d6d6] bg-white text-transparent",
                  ].join(" ")}
                  aria-hidden="true"
                >
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <aside className="rounded-[28px] border border-[#d6d6d6] bg-white p-6 sm:p-7 lg:sticky lg:top-[128px]">
        <p className="np-kicker np-kicker-red">Your preview set</p>
        <p className="mt-3 flex items-baseline gap-2 text-[48px] font-semibold leading-none tracking-[-0.035em] text-[#1d1d1f] tabular-nums">
          {orderedSelected.length}
          <span className="text-[15px] font-normal tracking-[-0.016em] text-[#707070]">
            / {subjects.length} subjects
          </span>
        </p>

        <div className="mt-6 border-t border-[#e6e6e8] pt-5">
          <p className="text-[12px] font-medium leading-[1.33] text-[#707070]">
            {displayName ? `Preparing as ${displayName}` : "Profile not named yet"}
          </p>
          <ul className="mt-3 space-y-2.5">
            {orderedSelected.map((subject) => {
              const tone = subjectTone(subject.colorToken);
              return (
                <li
                  key={subject.slug}
                  className="flex items-center justify-between gap-3 text-[14px] leading-[1.43] tracking-[-0.016em] text-[#1d1d1f]"
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: tone.accent }}
                      aria-hidden="true"
                    />
                    {subject.name}
                  </span>
                  <span className="text-[12px] text-[#86868b]">
                    {subject.slug === requiredSlug ? "Core" : "Elective"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {course ? (
          <div className="mt-5 rounded-[20px] bg-[#fafafc] p-4 border border-[#e6e6e8]">
            <p className="text-[12px] font-semibold text-[#1d1d1f]">Recommended for {course.label}</p>
            <ul className="mt-2 space-y-1.5">
              {course.subjects.map((s) => (
                <li key={`${s.slug}-${s.name}`} className="text-[12px] leading-[1.5] text-[#707070]">
                  <span className="font-medium text-[#1d1d1f]">{s.name}</span>
                  {s.required ? " (required)" : ""}
                  {s.note ? ` — ${s.note}` : ""}
                  {!allSlugs.includes(s.slug) && <span className="text-[#c81e2a]"> (not in pilot yet)</span>}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] leading-[1.5] text-[#86868b]">Confirm exact JAMB requirements with your target institution.</p>
          </div>
        ) : (
          <p className="mt-5 text-[13px] leading-[1.5] tracking-[-0.012em] text-[#707070]">
            English is required for JAMB. Keep the electives you want to explore now.
          </p>
        )}

        <button type="button" onClick={handleFinish} className="np-btn np-btn-primary mt-6 w-full">
          Finish setup
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <Link
          href="/preview/onboarding"
          className="np-btn np-btn-quiet mt-2 w-full justify-start px-2"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to profile
        </Link>

        <p className="mt-4 text-center text-[11px] leading-[1.5] text-[#86868b]">
          Choices are saved only in this browser.
        </p>
      </aside>
    </div>
  );
}
