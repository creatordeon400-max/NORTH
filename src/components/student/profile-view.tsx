"use client";

import { useState } from "react";
import Link from "next/link";
import type { SubjectSummary } from "@/modules/learning";
import type { AccountProfileState } from "@/app/profile/actions";
import { saveAccountProfile } from "@/app/profile/actions";
import { usePreviewState, resetPreviewState } from "@/components/preview/preview-store";
import { getJambCourse } from "@/lib/jamb-courses";
import { SiteFooter } from "@/components/layout/site-footer";

export function ProfileView({ subjects, account }: { subjects: SubjectSummary[]; account: AccountProfileState }) {
  const state = usePreviewState();
  // When signed in and an account profile exists, it takes precedence for
  // display; otherwise the browser-local profile is shown (honestly labelled).
  const accountProfile = account.signedIn ? account.profile : null;
  const shown = accountProfile?.name ? accountProfile : state.profile;
  const course = getJambCourse(shown.course);
  const selected = subjects.filter((s) => state.selectedSubjects.includes(s.slug));
  const hasProfile = Boolean(shown.name.trim());
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  async function syncToAccount() {
    setSyncStatus("Saving…");
    const result = await saveAccountProfile(state.profile);
    setSyncStatus(result.ok ? "Saved to your NORTH account." : result.error);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-10 sm:py-14">
        <p className="np-kicker np-kicker-red">Student profile</p>
        <h1 className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-foreground">
          {hasProfile ? shown.name : "Your profile"}
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-[1.7] text-foreground-muted">
          {account.signedIn
            ? "You are signed in. Use “Save browser profile to account” to store this profile in your NORTH account database. Dashboard and onboarding progress in this browser stay browser-local until synced."
            : "This profile is saved in this browser only. Account sign-in exists for provisioned accounts, but public registration and account provisioning are not available yet."}
        </p>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="surface-card p-6 sm:p-8">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">JAMB setup</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2 text-[14px]">
              <div><dt className="text-foreground-subtle">Name</dt><dd className="mt-1 font-medium text-foreground">{shown.name || "Not set"}</dd></div>
              <div><dt className="text-foreground-subtle">Exam year</dt><dd className="mt-1 font-medium text-foreground">JAMB {shown.examYear || "2026"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-foreground-subtle">Intended course / field</dt><dd className="mt-1 font-medium text-foreground">{course?.label || "Not selected"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-foreground-subtle">Focus</dt><dd className="mt-1 font-medium text-foreground">{shown.goal || "Not set"}</dd></div>
            </dl>

            {course && (
              <div className="mt-6 rounded-[20px] bg-surface-muted p-5">
                <p className="text-[13px] font-semibold text-foreground">Recommended JAMB subjects for {course.label}</p>
                <ul className="mt-3 space-y-2">
                  {course.subjects.map((s) => {
                    const available = subjects.some((sub) => sub.slug === s.slug);
                    return (
                      <li key={`${s.slug}-${s.name}`} className="text-[13px] leading-[1.5] text-foreground-muted">
                        <span className="font-medium text-foreground">{s.name}</span>
                        {s.required ? " (required)" : ""}
                        {s.note ? ` — ${s.note}` : ""}
                        {!available ? <span className="text-north-red"> · not in pilot yet</span> : <span className="text-[#1f7a55]"> · available in pilot</span>}
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-[11px] text-foreground-subtle">Confirm exact JAMB requirements with your target institution.</p>
              </div>
            )}

            <div className="mt-6">
              <p className="text-[13px] font-semibold text-foreground">Selected pilot subjects</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(selected.length > 0 ? selected : subjects).map((s) => (
                  <Link key={s.slug} href={`/learn/${s.slug}`} className="rounded-full border border-border bg-white px-3 py-1.5 text-[12px] font-medium text-foreground hover:border-ink">{s.name}</Link>
                ))}
                {subjects.length === 0 && <p className="text-[13px] text-foreground-muted">No subjects loaded.</p>}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/preview/onboarding" className="np-btn np-btn-primary">Edit profile</Link>
              <Link href="/preview/jamb-setup" className="np-btn np-btn-outline">Edit JAMB subjects</Link>
              <button type="button" onClick={() => { if (confirm("Clear local profile and progress from this browser?")) resetPreviewState(); }} className="np-btn np-btn-quiet text-north-red">Reset local data</button>
            </div>
          </div>

          <aside className="surface-card p-6">
            <p className="np-kicker">Account status</p>
            {account.signedIn ? (
              <>
                <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.02em] text-foreground">Account connected</h2>
                <p className="mt-3 text-[14px] leading-[1.7] text-foreground-muted">
                  Signed in as {account.email} ({account.role}).
                  {accountProfile?.name
                    ? " Showing your saved account profile above."
                    : " No account profile saved yet — save your browser profile to sync it."}
                </p>
                <button type="button" onClick={syncToAccount} className="np-btn np-btn-primary mt-5 w-full">Save browser profile to account</button>
                {syncStatus && <p role="status" className="mt-3 text-[13px] text-foreground-muted">{syncStatus}</p>}
              </>
            ) : (
              <>
                <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.02em] text-foreground">No account connected</h2>
                <p className="mt-3 text-[14px] leading-[1.7] text-foreground-muted">Sign-in exists for provisioned accounts only. Public registration, password recovery, and email verification are not available yet.</p>
                <Link href="/sign-in" className="np-btn np-btn-outline mt-5 w-full">Sign in (provisioned accounts)</Link>
              </>
            )}
            <div className="mt-6 border-t border-border pt-5">
              <p className="text-[12px] font-medium text-foreground-subtle">What works now</p>
              <ul className="mt-3 space-y-2 text-[13px] leading-[1.6] text-foreground-muted">
                <li>Set your course and JAMB subject combination</li>
                <li>Learn from real DB-backed lessons</li>
                <li>Answer server-graded practice questions</li>
                <li>Track progress in this browser</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
