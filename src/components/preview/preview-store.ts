"use client";

export type {
  PreviewAttempt,
  PreviewProfile,
  PreviewState,
  StudentAttempt,
  StudentProfile,
  StudentState,
  StudyCourse,
} from "@/lib/student-store";

export {
  PREVIEW_STORAGE_KEY,
  STUDENT_STORAGE_KEY,
  countCompletedLessonsForSubject,
  lessonKey,
  listAttemptsForSubject,
  loadPreviewState,
  loadStudentState,
  markLessonComplete,
  markPreviewLessonComplete,
  previewLessonKey,
  recordAttempt,
  recordPreviewAttempt,
  resetPreviewState,
  resetStudentState,
  savePreviewProfile,
  savePreviewSubjects,
  saveStudentProfile,
  saveStudentSubjects,
  summarizePreviewProgress,
  summarizeProgress,
  useLoadedPreviewState,
  useLoadedStudentState,
  usePreviewState,
  useStudentState,
} from "@/lib/student-store";
