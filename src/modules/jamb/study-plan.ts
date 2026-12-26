/**
 * Ten-week JAMB study plan engine.
 *
 * Founder-approved configuration:
 * - Duration: 10 weeks.
 * - Daily focused study: 360 minutes (English 75, Mathematics 90, Chemistry 90, Physics 90).
 * - Daily recall: 15 minutes.
 * - The first eight weeks cover the syllabus topics in the agreed weekly sequence.
 * - Weeks 9-10 are reserved for revision, timed practice and examination readiness.
 * - Missed sessions can be rescheduled; unfinished topics are never silently dropped.
 */

export type SubjectCode = "use-of-english" | "mathematics" | "chemistry" | "physics";

export const SUBJECT_CODES: SubjectCode[] = [
  "use-of-english",
  "mathematics",
  "chemistry",
  "physics",
];

export const DAILY_MINUTES: Record<SubjectCode, number> = {
  "use-of-english": 75,
  mathematics: 90,
  chemistry: 90,
  physics: 90,
};

export const RECALL_MINUTES = 15;

export const STUDY_WEEKS = 10;

/** Stable topic code: `<subjectCode>#<topicNumber>`. */
export function topicCode(subjectCode: SubjectCode, topicNumber: number): string {
  return `${subjectCode}#${topicNumber}`;
}

/** The agreed weekly topic sequence (syllabus topics per subject per week). */
export function buildWeeklyTopics(): Record<number, Partial<Record<SubjectCode, string[]>>> {
  const math = (nums: number[]) => nums.map((n) => topicCode("mathematics", n));
  const chem = (nums: number[]) => nums.map((n) => topicCode("chemistry", n));
  const phys = (nums: number[]) => nums.map((n) => topicCode("physics", n));
  const eng = (nums: number[]) => nums.map((n) => topicCode("use-of-english", n));

  return {
    1: { "use-of-english": eng([1]), mathematics: math([1, 2, 3]), chemistry: chem([1, 2]), physics: phys([1, 2, 3, 4, 5]) },
    2: { "use-of-english": eng([2]), mathematics: math([4, 5, 6]), chemistry: chem([3, 4]), physics: phys([6, 7, 8, 9, 10]) },
    3: { "use-of-english": eng([3]), mathematics: math([7, 8, 9]), chemistry: chem([5, 6]), physics: phys([11, 12, 13, 14, 15]) },
    4: { mathematics: math([10, 11, 12]), chemistry: chem([7, 8]), physics: phys([16, 17, 18, 19, 20]) },
    5: { mathematics: math([13, 14, 15]), chemistry: chem([9, 10, 11]), physics: phys([21, 22, 23, 24, 25]) },
    6: { mathematics: math([16, 17, 18]), chemistry: chem([12, 13]), physics: phys([26, 27, 28, 29, 30]) },
    7: { mathematics: math([19, 20, 21]), chemistry: chem([14, 15, 16]), physics: phys([31, 32, 33, 34, 35]) },
    8: { mathematics: math([22, 23]), chemistry: chem([17, 18]), physics: phys([36, 37, 38, 39]) },
    9: {},
    10: {},
  };
}

export type StudyBlock = {
  subject: SubjectCode;
  minutes: number;
  topics: string[];
};

export type RecallBlock = {
  kind: "recall";
  minutes: number;
};

export type DayBlock = StudyBlock | RecallBlock;

export type DailySession = {
  date: string;
  week: number;
  dayIndex: number;
  blocks: DayBlock[];
};

export type StudyPlan = {
  startDate: string;
  sessions: DailySession[];
  weeklyTopics: ReturnType<typeof buildWeeklyTopics>;
};

export type CompletionMap = Record<string, boolean>;

const DAY_COUNT = 5;

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

function startOfWeek(iso: string): Date {
  const d = parseISODate(iso);
  const day = d.getDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Build the ten-week study plan starting from `startDate`
 * (default: the Monday of the week containing 2027-01-04).
 */
export function buildStudyPlan(startDate: string = "2027-01-04"): StudyPlan {
  const weeklyTopics = buildWeeklyTopics();
  const sessions: DailySession[] = [];
  for (let week = 1; week <= STUDY_WEEKS; week++) {
    const weekTopics = weeklyTopics[week] ?? {};
    for (let dayIndex = 0; dayIndex < DAY_COUNT; dayIndex++) {
      const date = addDays(toISODate(startOfWeek(startDate)), (week - 1) * 7 + dayIndex);
      const blocks: DayBlock[] = [];
      for (const subject of SUBJECT_CODES) {
        const topics = weekTopics[subject] ?? [];
        if (dayIndex < topics.length) {
          blocks.push({
            subject,
            minutes: DAILY_MINUTES[subject],
            topics: [topics[dayIndex]],
          });
        }
      }
      blocks.push({ kind: "recall", minutes: RECALL_MINUTES });
      sessions.push({ date, week, dayIndex, blocks });
    }
  }
  return { startDate, sessions, weeklyTopics };
}

/** Session for a given date, if any. */
export function getSessionForDate(plan: StudyPlan, date: string): DailySession | undefined {
  return plan.sessions.find((s) => s.date === date);
}

/** All not-yet-completed sessions, in plan order. */
export function getPendingSessions(plan: StudyPlan, completed: CompletionMap): DailySession[] {
  return plan.sessions.filter((s) => !completed[s.date]);
}

/** Whether a session for `date` is marked completed. */
export function isSessionCompleted(date: string, completed: CompletionMap): boolean {
  return completed[date] === true;
}

/**
 * Reschedule a missed session: remove it from its original date and merge its
 * blocks into `targetDate`, appending the moved topics to same-subject blocks
 * and adding new subject blocks when needed. The recall block stays at most
 * once per day.
 */
export function rescheduleSession(
  plan: StudyPlan,
  date: string,
  targetDate: string,
): StudyPlan {
  const session = plan.sessions.find((s) => s.date === date);
  if (!session) {
    throw new Error(`No session found for date ${date}`);
  }
  const target = getSessionForDate(plan, targetDate);
  if (!target) {
    throw new Error(`No target session found for date ${targetDate}`);
  }

  const movedStudyBlocks = session.blocks.filter(
    (b): b is StudyBlock => "subject" in b,
  );

  // Target study blocks, in subject order.
  const targetStudyBlocks = target.blocks.filter(
    (b): b is StudyBlock => "subject" in b,
  );
  const movedBySubject = new Map<string, StudyBlock[]>();
  for (const b of movedStudyBlocks) {
    const list = movedBySubject.get(b.subject) ?? [];
    list.push(b);
    movedBySubject.set(b.subject, list);
  }

  const newBlocks: DayBlock[] = [];
  for (const b of targetStudyBlocks) {
    const movedList = movedBySubject.get(b.subject);
    if (movedList) {
      // Merge the moved topics into the target's block for the same subject.
      newBlocks.push({
        subject: b.subject,
        minutes: b.minutes,
        topics: [...b.topics, ...movedList.flatMap((m) => m.topics)],
      });
      movedBySubject.delete(b.subject);
    } else {
      newBlocks.push(b);
    }
  }
  for (const list of movedBySubject.values()) {
    for (const b of list) {
      if (!newBlocks.some((x) => "subject" in x && x.subject === b.subject)) {
        newBlocks.push(b);
      }
    }
  }
  if (!newBlocks.some((b) => "kind" in b)) {
    newBlocks.push({ kind: "recall", minutes: RECALL_MINUTES });
  }

  const sessions = plan.sessions.filter((s) => s.date !== date);
  const targetIdx = sessions.findIndex((s) => s.date === targetDate);
  if (targetIdx >= 0) {
    sessions[targetIdx] = { ...sessions[targetIdx], blocks: newBlocks };
  } else {
    sessions.push({ ...target, blocks: newBlocks });
  }
  return { ...plan, sessions };
}
