import { describe, expect, it } from "vitest";
import {
  DAILY_MINUTES,
  RECALL_MINUTES,
  buildStudyPlan,
  getPendingSessions,
  getSessionForDate,
  isSessionCompleted,
  rescheduleSession,
  topicCode,
} from "./study-plan";

describe("study plan engine", () => {
  const plan = buildStudyPlan();

  it("creates one session per day for ten weeks (5 days each)", () => {
    expect(plan.sessions.length).toBe(50);
    expect(plan.sessions[0].week).toBe(1);
    expect(plan.sessions[0].dayIndex).toBe(0);
    expect(plan.sessions[49].week).toBe(10);
    expect(plan.sessions[49].dayIndex).toBe(4);
  });

  it("includes exactly one recall block per day with 15 minutes", () => {
    for (const session of plan.sessions) {
      const recall = session.blocks.filter((b) => "kind" in b);
      expect(recall.length).toBe(1);
      expect(recall[0].minutes).toBe(RECALL_MINUTES);
    }
  });

  it("orders study blocks by subject and totals 360 focused minutes on the first day", () => {
    const day0 = plan.sessions[0];
    expect(day0.blocks.map((b) => ("subject" in b ? b.subject : "recall"))).toEqual([
      "use-of-english",
      "mathematics",
      "chemistry",
      "physics",
      "recall",
    ]);
    const total = day0.blocks.reduce(
      (sum, b) => sum + ("subject" in b ? b.minutes : b.minutes),
      0,
    );
    expect(total).toBe(75 + 90 + 90 + 90 + 15);
    for (const b of day0.blocks) {
      if ("subject" in b) {
        expect(b.minutes).toBe(DAILY_MINUTES[b.subject]);
      }
    }
  });

  it("preserves the agreed weekly topic sequence", () => {
    // Week 1 topics: english#1, math#1..3, chem#1..2, phys#1..5
    const week1 = plan.weeklyTopics[1];
    expect(week1?.["use-of-english"]).toEqual([topicCode("use-of-english", 1)]);
    expect(week1?.mathematics).toEqual([
      topicCode("mathematics", 1),
      topicCode("mathematics", 2),
      topicCode("mathematics", 3),
    ]);
    expect(week1?.physics).toHaveLength(5);

    // Day 0 of week 1 carries the first topic of each subject with topics left.
    const day0 = getSessionForDate(plan, "2027-01-04")!;
    const day0Study = day0.blocks.filter((b) => "subject" in b);
    expect(day0Study.map((b) => ("subject" in b ? b.topics[0] : ""))).toEqual([
      topicCode("use-of-english", 1),
      topicCode("mathematics", 1),
      topicCode("chemistry", 1),
      topicCode("physics", 1),
    ]);
  });

  it("splits a subject's topics across consecutive days", () => {
    // Week 1 day 1: math#2, chem#2, phys#2
    const day1 = getSessionForDate(plan, "2027-01-05")!;
    const studyBlocks = day1.blocks.filter((b) => "subject" in b);
    expect(studyBlocks.map((b) => ("subject" in b ? b.topics[0] : ""))).toEqual([
      topicCode("mathematics", 2),
      topicCode("chemistry", 2),
      topicCode("physics", 2),
    ]);
  });

  it("returns all sessions as pending when nothing is completed", () => {
    expect(getPendingSessions(plan, {}).length).toBe(50);
  });

  it("excludes completed sessions from pending", () => {
    const completed = { "2027-01-04": true };
    expect(getPendingSessions(plan, completed).length).toBe(49);
    expect(isSessionCompleted("2027-01-04", completed)).toBe(true);
    expect(isSessionCompleted("2027-01-05", completed)).toBe(false);
  });

  it("reschedules a missed session onto the next day", () => {
    // Week 1 day 4 (2027-01-08) has only physics#5; move it to week 2 day 0 (2027-01-11).
    const target = "2027-01-11";
    const rescheduled = rescheduleSession(plan, "2027-01-08", target);
    const targetSession = getSessionForDate(rescheduled, target)!;
    const physBlocks = targetSession.blocks.filter(
      (b) => "subject" in b && b.subject === "physics",
    );
    expect(physBlocks.map((b) => ("subject" in b ? b.topics : []))).toEqual([
      [topicCode("physics", 6), topicCode("physics", 5)],
    ]);
    // The original date no longer has a session.
    expect(getSessionForDate(rescheduled, "2027-01-08")).toBeUndefined();
  });
});
