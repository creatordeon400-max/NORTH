/**
 * Progress store for the JAMB study system (client-side persistence).
 *
 * No database is used in this stage; progress is persisted to localStorage
 * when available (browsers) and kept in memory otherwise (tests, SSR).
 */

import { jambSyllabus } from "./index";
import {
  createTopicMasteryRecord,
  updateTopicMastery,
  type MasteryAttempt,
  type TopicMasteryRecord,
  type TopicMasteryStore,
} from "./mastery";

const STORAGE_KEY = "north.jamb.progress.v1";

export type ProgressState = {
  completedSessions: Record<string, boolean>;
  topicMastery: TopicMasteryStore;
};

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function loadPersisted(): ProgressState {
  if (!isBrowser()) {
    return { completedSessions: {}, topicMastery: new Map() };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { completedSessions: {}, topicMastery: new Map() };
    }
    const parsed = JSON.parse(raw) as ProgressState;
    return {
      completedSessions: parsed.completedSessions ?? {},
      topicMastery: new Map(Object.entries(parsed.topicMastery ?? {})),
    };
  } catch {
    return { completedSessions: {}, topicMastery: new Map() };
  }
}

let state: ProgressState = loadPersisted();

export function loadProgress(): ProgressState {
  return state;
}

export function persistProgress(): void {
  if (!isBrowser()) {
    return;
  }
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        completedSessions: state.completedSessions,
        topicMastery: Object.fromEntries(state.topicMastery),
      }),
    );
  } catch {
    // Storage may be unavailable (private mode); progress stays in memory.
  }
}

export function isSessionCompleted(date: string): boolean {
  return state.completedSessions[date] === true;
}

export function completeSession(date: string): void {
  state.completedSessions[date] = true;
  persistProgress();
}

/** All syllabus topic keys. */
export function allTopicKeys(): string[] {
  return jambSyllabus.subjects.flatMap((subject) =>
    subject.topics.map((topic) => `${subject.code}#${topic.number}`),
  );
}

export function getTopicMasteryRecord(topicKey: string): TopicMasteryRecord | undefined {
  return state.topicMastery.get(topicKey);
}

export function recordTopicAttempt(
  topicKey: string,
  attempt: MasteryAttempt,
): TopicMasteryRecord | undefined {
  if (!state.topicMastery.has(topicKey)) {
    state.topicMastery.set(topicKey, createTopicMasteryRecord(topicKey));
  }
  const record = updateTopicMastery(state.topicMastery, {
    topicKey,
    attempt,
  });
  persistProgress();
  return record;
}

export function resetProgress(): void {
  state = { completedSessions: {}, topicMastery: new Map() };
  persistProgress();
}
