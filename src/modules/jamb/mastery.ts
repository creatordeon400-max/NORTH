/**
 * Topic mastery tracking and spaced revision for the JAMB study system.
 *
 * Rules (founder-approved):
 * - Topic states: not_started | learning | needs_revision | mastered.
 * - Mastery requires at least 80% accuracy across two separate attempts.
 * - The two attempts must test different learning objectives.
 * - Opening a lesson does not count as mastery (only graded question attempts do).
 * - Spaced revision offsets: 1, 3, 7, 14 days after the last studied date.
 */

export type TopicMasteryState = "not_started" | "learning" | "needs_revision" | "mastered";

export const MASTERY_THRESHOLD = 0.8;
export const REVISION_OFFSET_DAYS = [1, 3, 7, 14] as const;

export interface MasteryAttempt {
  /** Learning objective identifiers tested in this attempt. */
  objectives: string[];
  correct: number;
  total: number;
  date: string;
}

export interface TopicMasteryRecord {
  topicKey: string;
  state: TopicMasteryState;
  attempts: MasteryAttempt[];
  lastStudiedDate: string | null;
  revisionDueDates: string[];
  everMastered: boolean;
}

export interface RecordTopicAttemptInput {
  topicKey: string;
  attempt: MasteryAttempt;
}

function computeOverallAccuracy(record: TopicMasteryRecord): number | null {
  const total = record.attempts.reduce((sum, a) => sum + a.total, 0);
  if (total === 0) {
    return null;
  }
  const correct = record.attempts.reduce((sum, a) => sum + a.correct, 0);
  return correct / total;
}

function hasDifferentObjectiveSets(record: TopicMasteryRecord): boolean {
  if (record.attempts.length < 2) {
    return false;
  }
  const sets = record.attempts.map((a) => new Set(a.objectives));
  for (let i = 0; i < sets.length; i++) {
    for (let j = i + 1; j < sets.length; j++) {
      for (const objective of sets[i]) {
        if (!sets[j].has(objective)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function isMastered(record: TopicMasteryRecord): boolean {
  if (record.attempts.length < 2) {
    return false;
  }
  const accuracy = computeOverallAccuracy(record);
  if (accuracy === null || accuracy < MASTERY_THRESHOLD) {
    return false;
  }
  return hasDifferentObjectiveSets(record);
}

export function computeTopicState(record: TopicMasteryRecord): TopicMasteryState {
  if (record.attempts.length === 0) {
    return "not_started";
  }
  if (isMastered(record)) {
    return "mastered";
  }
  if (record.everMastered) {
    return "needs_revision";
  }
  return "learning";
}

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

export function revisionDueDatesFor(lastStudiedDate: string | null): string[] {
  if (lastStudiedDate === null) {
    return [];
  }
  return REVISION_OFFSET_DAYS.map((offset) => addDays(lastStudiedDate, offset));
}

/**
 * Record an attempt for a topic and recompute its state, last studied date
 * and revision due dates.
 */
export function recordTopicAttempt(
  record: TopicMasteryRecord,
  input: RecordTopicAttemptInput,
): TopicMasteryRecord {
  const attempt = input.attempt;
  if (record.attempts.some((a) => a.date === attempt.date && a.total === attempt.total && a.correct === attempt.correct)) {
    return record;
  }
  const attempts = [...record.attempts, attempt];
  const lastStudiedDate = attempts[attempts.length - 1].date;
  const next: TopicMasteryRecord = {
    topicKey: input.topicKey,
    state: "learning",
    attempts,
    lastStudiedDate,
    revisionDueDates: revisionDueDatesFor(lastStudiedDate),
    everMastered: record.everMastered,
  };
  if (isMastered(next)) {
    next.state = "mastered";
    next.everMastered = true;
  } else if (record.everMastered) {
    next.state = "needs_revision";
  } else {
    next.state = "learning";
  }
  return next;
}

/**
 * Topic mastery records store (in-memory for this stage).
 */
export type TopicMasteryStore = Map<string, TopicMasteryRecord>;

const initialRecords = new Map<string, TopicMasteryRecord>();

/** Load topic mastery records (in-memory store for this stage). */
export function getTopicMasteryRecords(): Map<string, TopicMasteryRecord> {
  return initialRecords;
}

/** Reset the in-memory topic mastery store (used by tests). */
export function resetTopicMasteryStore(): void {
  initialRecords.clear();
}

/** Create an empty record for a topic key. */
export function createTopicMasteryRecord(topicKey: string): TopicMasteryRecord {
  return {
    topicKey,
    state: "not_started",
    attempts: [],
    lastStudiedDate: null,
    revisionDueDates: [],
    everMastered: false,
  };
}

/** Record an attempt for a topic in the store and return the updated record. */
export function updateTopicMastery(
  store: TopicMasteryStore,
  input: RecordTopicAttemptInput,
): TopicMasteryRecord {
  let record = store.get(input.topicKey);
  if (!record) {
    record = createTopicMasteryRecord(input.topicKey);
  }
  const updated = recordTopicAttempt(record, input);
  store.set(input.topicKey, updated);
  return updated;
}

/** Is the topic due for spaced revision today? */
export function isRevisionDue(record: TopicMasteryRecord, today: string): boolean {
  return record.revisionDueDates.some((d) => d <= today);
}
