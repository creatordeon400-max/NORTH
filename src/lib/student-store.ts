"use client";

import { useSyncExternalStore } from "react";

export const STUDENT_STORAGE_KEY = "north.student.v1";
const LEGACY_PREVIEW_KEY = "north.preview.student.v2";
const CHANGE_EVENT = "north:student-change";

export type StudyCourse =
  | "engineering"
  | "medicine-health"
  | "computing"
  | "physical-science"
  | "biological-science"
  | "business-management"
  | "social-science"
  | "arts-humanities"
  | "law"
  | "education"
  | "agriculture-environment"
  | "undecided";

export type EducationStageId = "primary"|"junior-secondary"|"senior-secondary"|"sixth-form"|"college"|"polytechnic"|"university"|"vocational-technical"|"postgraduate"|"professional-development"|"lifelong-learning"|"";

export type StudentProfile = {
  name: string;
  examYear: string;
  goal: string;
  course: StudyCourse | "";
  stage: EducationStageId;
  country: string;
  institution: string;
  facultyId: string;
  departmentId: string;
  programmeId: string;
  level: string;
  className: string;
  examGoals: string[];
  skills: string[];
};
export type StudentAttempt = {
  stepId: string;
  questionId: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  subjectSlug: string;
  topicSlug: string;
  lessonSlug: string;
  lessonTitle: string;
  answeredAt: string;
};
export type StudentState = {
  version: 1;
  profile: StudentProfile;
  selectedSubjects: string[];
  setupComplete: boolean;
  completedLessons: string[];
  attempts: Record<string, StudentAttempt>;
};

function empty(): StudentState {
  return {
    version: 1,
    profile: { name: "", examYear: "2026", goal: "", course: "", stage: "senior-secondary", country: "Nigeria", institution: "", facultyId: "", departmentId: "", programmeId: "", level: "", className: "", examGoals: ["JAMB"], skills: [] },
    selectedSubjects: [],
    setupComplete: false,
    completedLessons: [],
    attempts: {},
  };
}
const SERVER_SNAPSHOT: StudentState = empty();
function isRecord(v: unknown): v is Record<string, unknown> { return typeof v === "object" && v !== null && !Array.isArray(v); }
function asString(v: unknown, fb = ""): string { return typeof v === "string" ? v : fb; }
function sanitizeAttempts(value: unknown): Record<string, StudentAttempt> {
  const result: Record<string, StudentAttempt> = {};
  if (!isRecord(value)) return result;
  for (const [key, raw] of Object.entries(value)) {
    if (!isRecord(raw)) continue;
    const stepId = asString(raw.stepId, key);
    const questionId = asString(raw.questionId);
    const selectedOptionId = asString(raw.selectedOptionId);
    const correctOptionId = asString(raw.correctOptionId);
    const subjectSlug = asString(raw.subjectSlug);
    const topicSlug = asString(raw.topicSlug);
    const lessonSlug = asString(raw.lessonSlug);
    if (!stepId || !questionId || !selectedOptionId || !correctOptionId || !subjectSlug || !lessonSlug) continue;
    result[stepId] = { stepId, questionId, selectedOptionId, correctOptionId, isCorrect: raw.isCorrect === true, subjectSlug, topicSlug, lessonSlug, lessonTitle: asString(raw.lessonTitle), answeredAt: asString(raw.answeredAt, new Date(0).toISOString()) };
  }
  return result;
}
function parseState(raw: string): StudentState {
  try {
    const p: unknown = JSON.parse(raw);
    if (!isRecord(p) || p.version !== 1) return empty();
    const profileRaw = isRecord(p.profile) ? p.profile : {};
    const selectedSubjects = Array.isArray(p.selectedSubjects) ? Array.from(new Set(p.selectedSubjects.filter((i): i is string => typeof i === "string" && i.length > 0))) : [];
    const completedLessons = Array.isArray(p.completedLessons) ? Array.from(new Set(p.completedLessons.filter((i): i is string => typeof i === "string" && i.length > 0))) : [];
    return { version: 1, profile: { name: asString(profileRaw.name).slice(0, 60), examYear: asString(profileRaw.examYear, "2026").slice(0, 4), goal: asString(profileRaw.goal).slice(0, 160), course: asString(profileRaw.course).slice(0, 40) as StudentProfile["course"], stage: (asString(profileRaw.stage).slice(0, 40) as StudentProfile["stage"]) || "senior-secondary", country: asString(profileRaw.country, "Nigeria").slice(0, 60), institution: asString(profileRaw.institution).slice(0, 120), facultyId: asString(profileRaw.facultyId).slice(0, 80), departmentId: asString(profileRaw.departmentId).slice(0, 80), programmeId: asString(profileRaw.programmeId).slice(0, 80), level: asString(profileRaw.level).slice(0, 40), className: asString(profileRaw.className).slice(0, 40), examGoals: Array.isArray(profileRaw.examGoals) ? profileRaw.examGoals.filter((v): v is string => typeof v === "string").slice(0, 12) : ["JAMB"], skills: Array.isArray(profileRaw.skills) ? profileRaw.skills.filter((v): v is string => typeof v === "string").slice(0, 20) : [] }, selectedSubjects, setupComplete: p.setupComplete === true, completedLessons, attempts: sanitizeAttempts(p.attempts) };
  } catch { return empty(); }
}
function readRaw(): string | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage.getItem(STUDENT_STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_PREVIEW_KEY); } catch { return null; }
}
let cached: StudentState | null = null;
let cachedRaw: string | null | undefined;
function getClientSnapshot(): StudentState {
  const raw = readRaw();
  if (cached && raw === cachedRaw) return cached;
  cachedRaw = raw;
  cached = raw ? parseState(raw) : empty();
  return cached;
}
function getServerSnapshot(): StudentState { return SERVER_SNAPSHOT; }
function emit(): void { if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT)); }
function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => { if (e.key === STUDENT_STORAGE_KEY || e.key === LEGACY_PREVIEW_KEY || e.key === null) { cached = null; cachedRaw = undefined; cb(); } };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(CHANGE_EVENT, cb); };
}
function write(next: StudentState): void {
  const raw = JSON.stringify(next);
  try { if (typeof window !== "undefined") window.localStorage.setItem(STUDENT_STORAGE_KEY, raw); cachedRaw = raw; } catch { cachedRaw = readRaw(); }
  cached = next; emit();
}
export function useStudentState(): StudentState { return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot); }
export function useLoadedStudentState(): StudentState | null { return useSyncExternalStore(subscribe, getClientSnapshot, () => null); }
export function loadStudentState(): StudentState { return getClientSnapshot(); }
export function lessonKey(subjectSlug: string, topicSlug: string, lessonSlug: string): string { return `${subjectSlug}/${topicSlug}/${lessonSlug}`; }
export function saveStudentProfile(input: Partial<StudentProfile> & { name: string; examYear: string; goal: string; course?: StudentProfile["course"] }): void {
  const c = getClientSnapshot();
  const p = c.profile;
  write({ ...c, profile: {
    name: input.name.trim().slice(0, 60),
    examYear: input.examYear.trim().slice(0, 4) || "2026",
    goal: input.goal.trim().slice(0, 160),
    course: ((input.course ?? p.course) || "").slice(0, 40) as StudentProfile["course"],
    stage: ((input.stage ?? p.stage) || "senior-secondary") as StudentProfile["stage"],
    country: ((input.country ?? p.country) || "Nigeria").trim().slice(0, 60),
    institution: ((input.institution ?? p.institution) || "").trim().slice(0, 120),
    facultyId: ((input.facultyId ?? p.facultyId) || "").trim().slice(0, 80),
    departmentId: ((input.departmentId ?? p.departmentId) || "").trim().slice(0, 80),
    programmeId: ((input.programmeId ?? p.programmeId) || "").trim().slice(0, 80),
    level: ((input.level ?? p.level) || "").trim().slice(0, 40),
    className: ((input.className ?? p.className) || "").trim().slice(0, 40),
    examGoals: Array.isArray(input.examGoals) ? input.examGoals.slice(0, 12) : p.examGoals,
    skills: Array.isArray(input.skills) ? input.skills.slice(0, 20) : p.skills,
  } });
}
export function saveStudentSubjects(subjectSlugs: string[]): void {
  const c = getClientSnapshot();
  write({ ...c, selectedSubjects: Array.from(new Set(subjectSlugs.map((s) => s.trim()).filter(Boolean))), setupComplete: true });
}
export function markLessonComplete(key: string): void { const c = getClientSnapshot(); if (c.completedLessons.includes(key)) return; write({ ...c, completedLessons: [...c.completedLessons, key] }); }
export function recordAttempt(attempt: Omit<StudentAttempt, "answeredAt"> & { answeredAt?: string }): void {
  const c = getClientSnapshot();
  write({ ...c, attempts: { ...c.attempts, [attempt.stepId]: { ...attempt, answeredAt: attempt.answeredAt ?? new Date().toISOString() } } });
}
export function resetStudentState(): void {
  try { if (typeof window !== "undefined") { window.localStorage.removeItem(STUDENT_STORAGE_KEY); } } catch {}
  cached = empty(); cachedRaw = readRaw(); emit();
}
export function countCompletedLessonsForSubject(state: StudentState, subjectSlug: string): number { const p = `${subjectSlug}/`; return state.completedLessons.filter((k) => k.startsWith(p)).length; }
export function listAttemptsForSubject(state: StudentState, subjectSlug: string): StudentAttempt[] { return Object.values(state.attempts).filter((a) => a.subjectSlug === subjectSlug); }
export function summarizeProgress(state: StudentState) {
  const attempts = Object.values(state.attempts); const correct = attempts.filter((a) => a.isCorrect).length;
  return { completedLessons: state.completedLessons.length, answered: attempts.length, correct, accuracy: attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : null };
}


// Compatibility aliases for the preview journey (same local store).
export type PreviewProfile = StudentProfile;
export type PreviewAttempt = StudentAttempt;
export type PreviewState = StudentState;
export const PREVIEW_STORAGE_KEY = STUDENT_STORAGE_KEY;
export const usePreviewState = useStudentState;
export const useLoadedPreviewState = useLoadedStudentState;
export const loadPreviewState = loadStudentState;
export const previewLessonKey = lessonKey;
export const savePreviewProfile = saveStudentProfile;
export const savePreviewSubjects = saveStudentSubjects;
export const markPreviewLessonComplete = markLessonComplete;
export const recordPreviewAttempt = recordAttempt;
export const resetPreviewState = resetStudentState;
export const summarizePreviewProgress = summarizeProgress;
