import { describe, expect, it } from "vitest";
import {
  createTopicMasteryRecord,
  isMastered,
  isRevisionDue,
  recordTopicAttempt,
  revisionDueDatesFor,
  updateTopicMastery,
} from "./mastery";

function attempt(objectives: string[], correct: number, total: number, date: string) {
  return { objectives, correct, total, date };
}

describe("topic mastery rules", () => {
  it("starts not_started with no attempts", () => {
    const record = createTopicMasteryRecord("mathematics#1");
    expect(record.state).toBe("not_started");
    expect(record.attempts).toHaveLength(0);
  });

  it("records the first attempt as learning and not mastered", () => {
    let record = createTopicMasteryRecord("mathematics#1");
    record = recordTopicAttempt(record, {
      topicKey: "mathematics#1",
      attempt: attempt(["use of mathematics: solve equations"], 2, 2, "2027-01-04"),
    });
    expect(record.state).toBe("learning");
    expect(isMastered(record)).toBe(false);
  });

  it("requires two attempts with different objective sets and >=80% accuracy for mastery", () => {
    let record = createTopicMasteryRecord("mathematics#1");
    record = recordTopicAttempt(record, {
      topicKey: "mathematics#1",
      attempt: attempt(["obj-a"], 1, 1, "2027-01-04"),
    });
    record = recordTopicAttempt(record, {
      topicKey: "mathematics#1",
      attempt: attempt(["obj-a"], 1, 1, "2027-01-05"),
    });
    // Same objective set: not mastered even with perfect accuracy.
    expect(isMastered(record)).toBe(false);

    record = recordTopicAttempt(record, {
      topicKey: "mathematics#1",
      attempt: attempt(["obj-b"], 1, 1, "2027-01-06"),
    });
    expect(isMastered(record)).toBe(true);
    expect(record.state).toBe("mastered");
  });

  it("does not master with accuracy below the threshold", () => {
    let record = createTopicMasteryRecord("physics#1");
    record = recordTopicAttempt(record, {
      topicKey: "physics#1",
      attempt: attempt(["obj-a"], 0, 2, "2027-01-04"),
    });
    record = recordTopicAttempt(record, {
      topicKey: "physics#1",
      attempt: attempt(["obj-b"], 1, 2, "2027-01-05"),
    });
    // 50% overall accuracy: not mastered.
    expect(isMastered(record)).toBe(false);
    expect(record.state).toBe("learning");
  });

  it("marks a previously mastered topic as needs_revision after a poor attempt", () => {
    let record = createTopicMasteryRecord("chemistry#1");
    record = recordTopicAttempt(record, {
      topicKey: "chemistry#1",
      attempt: attempt(["obj-a"], 1, 1, "2027-01-04"),
    });
    record = recordTopicAttempt(record, {
      topicKey: "chemistry#1",
      attempt: attempt(["obj-b"], 1, 1, "2027-01-05"),
    });
    record = recordTopicAttempt(record, {
      topicKey: "chemistry#1",
      attempt: attempt(["obj-c"], 0, 2, "2027-01-06"),
    });
    expect(record.state).toBe("needs_revision");
  });

  it("computes spaced revision offsets from the last studied date", () => {
    expect(revisionDueDatesFor("2027-01-04")).toEqual([
      "2027-01-05",
      "2027-01-07",
      "2027-01-11",
      "2027-01-18",
    ]);
    expect(revisionDueDatesFor(null)).toEqual([]);
  });

  it("reports revision due once the earliest offset has passed", () => {
    let record = createTopicMasteryRecord("mathematics#1");
    record = recordTopicAttempt(record, {
      topicKey: "mathematics#1",
      attempt: attempt(["obj-a"], 1, 1, "2027-01-04"),
    });
    expect(isRevisionDue(record, "2027-01-04")).toBe(false);
    expect(isRevisionDue(record, "2027-01-05")).toBe(true);
    expect(isRevisionDue(record, "2027-01-06")).toBe(true);
  });

  it("updateTopicMastery stores records by topic key", () => {
    const store = new Map();
    const record = updateTopicMastery(store, {
      topicKey: "physics#2",
      attempt: attempt(["obj-x"], 1, 1, "2027-01-04"),
    });
    expect(store.has("physics#2")).toBe(true);
    expect(record.topicKey).toBe("physics#2");
  });

  it("ignores duplicate attempts (same date, total and correct)", () => {
    let record = createTopicMasteryRecord("physics#2");
    record = recordTopicAttempt(record, {
      topicKey: "physics#2",
      attempt: attempt(["obj-x"], 1, 1, "2027-01-04"),
    });
    const before = record.attempts.length;
    const after = recordTopicAttempt(record, {
      topicKey: "physics#2",
      attempt: attempt(["obj-x"], 1, 1, "2027-01-04"),
    });
    expect(after.attempts).toHaveLength(before);
  });
});
