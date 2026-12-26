"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
} from "@/components/preview/icons";
import {
  savePreviewProfile,
  useLoadedPreviewState,
  type PreviewProfile,
} from "@/components/preview/preview-store";
import { JAMB_COURSES } from "@/lib/jamb-courses";

const EXAM_YEARS = ["2026", "2027", "2028"];

export function OnboardingForm() {
  const saved = useLoadedPreviewState();
  if (!saved) return <OnboardingFormShell />;
  return <OnboardingFormFields initialProfile={saved.profile} />;
}

function OnboardingFormShell() {
  return (
    <div
      aria-busy="true"
      className="np-rise np-delay-1 rounded-[28px] border border-[#e6e6e8] bg-white p-6 sm:p-8 lg:p-10"
    >
      <span className="sr-only">Loading your preview setup…</span>
      <div className="flex items-center justify-between gap-4">
        <div className="h-3 w-36 animate-pulse rounded-full bg-[#f5f5f7]" />
        <div className="h-3 w-20 animate-pulse rounded-full bg-[#fafafc]" />
      </div>
      <div className="np-segment-track mt-4" aria-hidden="true">
        <span className="np-segment" data-filled="false" />
        <span className="np-segment" data-filled="false" />
      </div>
      <div className="mt-8 space-y-6">
        <div>
          <div className="h-3 w-48 animate-pulse rounded-full bg-[#f5f5f7]" />
          <div className="mt-3 h-12 w-full animate-pulse rounded-full bg-[#fafafc]" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <div className="h-3 w-24 animate-pulse rounded-full bg-[#f5f5f7]" />
            <div className="mt-3 h-12 w-full animate-pulse rounded-full bg-[#fafafc]" />
          </div>
          <div>
            <div className="h-3 w-28 animate-pulse rounded-full bg-[#f5f5f7]" />
            <div className="mt-3 h-12 w-full animate-pulse rounded-full bg-[#fafafc]" />
          </div>
        </div>
      </div>
      <div className="mt-8 h-11 w-full animate-pulse rounded-full bg-[#fafafc]" />
    </div>
  );
}

function OnboardingFormFields({ initialProfile }: { initialProfile: PreviewProfile }) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [examYear, setExamYear] = useState(initialProfile.examYear || "2026");
  const [goal, setGoal] = useState(initialProfile.goal);
  const [course, setCourse] = useState<PreviewProfile["course"]>(initialProfile.course || "engineering");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter at least 2 characters so NORTH knows what to call you.");
      return;
    }
    if (trimmed.length > 60) {
      setError("Please keep your name to 60 characters or fewer.");
      return;
    }
    setError(null);
    savePreviewProfile({ name: trimmed, examYear, goal: goal.trim(), course: course as PreviewProfile["course"] });
    router.push("/preview/jamb-setup");
  }

  const years = EXAM_YEARS.includes(examYear) ? EXAM_YEARS : [examYear, ...EXAM_YEARS];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="np-rise np-delay-1 rounded-[28px] border border-[#e6e6e8] bg-white p-6 sm:p-8 lg:p-10"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="np-kicker np-kicker-bare text-[#707070]">Step 1 of 2 · Profile</p>
        <span className="text-[12px] font-medium leading-none text-[#86868b]">Saved locally</span>
      </div>
      <div className="np-segment-track mt-4" aria-hidden="true">
        <span className="np-segment" data-filled="true" />
        <span className="np-segment" data-filled="false" />
      </div>

      <div className="mt-8 space-y-6">
        <div className="np-field">
          <label htmlFor="preview-name" className="np-label">
            What should NORTH call you?
          </label>
          <input
            id="preview-name"
            name="name"
            type="text"
            autoComplete="given-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            maxLength={60}
            placeholder="First name or preferred name"
            className="np-input"
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? "preview-name-error" : "preview-name-help"}
            required
          />
          {error ? (
            <p id="preview-name-error" role="alert" className="text-[13px] leading-[1.4] text-[#c81e2a]">
              {error}
            </p>
          ) : (
            <p id="preview-name-help" className="text-[12px] leading-[1.5] tracking-[-0.01em] text-[#707070]">
              This is only used to greet you inside this browser preview.
            </p>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="np-field">
            <label htmlFor="preview-exam-year" className="np-label">
              Exam year
            </label>
            <select
              id="preview-exam-year"
              name="examYear"
              value={examYear}
              onChange={(event) => setExamYear(event.target.value)}
              className="np-input"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  JAMB {year}
                </option>
              ))}
            </select>
            <p className="text-[12px] leading-[1.5] tracking-[-0.01em] text-[#707070]">
              You can change this later in setup.
            </p>
          </div>

          <div className="np-field">
            <label htmlFor="preview-course" className="np-label">
              Intended course / field
            </label>
            <select
              id="preview-course"
              name="course"
              value={course}
              onChange={(event) => setCourse(event.target.value as PreviewProfile["course"])}
              className="np-input"
            >
              {JAMB_COURSES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <p className="text-[12px] leading-[1.5] tracking-[-0.01em] text-[#707070]">
              NORTH uses this to recommend your JAMB subject combination.
            </p>
          </div>
        </div>

        <div className="np-field">
          <label htmlFor="preview-focus" className="np-label">
            Main focus <span className="font-normal text-[#86868b]">(optional)</span>
          </label>
          <input
            id="preview-focus"
            name="focus"
            type="text"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            maxLength={160}
            placeholder="e.g. I want to study Engineering - strengthen Mathematics first"
            className="np-input"
          />
          <p className="text-[12px] leading-[1.5] tracking-[-0.01em] text-[#707070]">
            A short note for your own dashboard context.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#e6e6e8] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/preview" className="np-btn np-btn-quiet self-start sm:self-auto">
          <ArrowLeftIcon className="h-4 w-4" />
          Back to welcome
        </Link>
        <button type="submit" className="np-btn np-btn-primary">
          Continue to JAMB setup
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-[20px] bg-[#fafafc] p-4">
        <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#1d1d1f]" />
        <p className="text-[12px] leading-[1.55] tracking-[-0.01em] text-[#707070]">
          No account is created and nothing is sent to the database. This profile is stored
          only in this browser&apos;s localStorage.
        </p>
      </div>
    </form>
  );
}
