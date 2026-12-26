import { describe, expect, it } from "vitest";
import { getJambSubject, jambSyllabus, validateJambSyllabus } from "./index";

describe("jamb syllabus data", () => {
  it("exposes the four JAMB subjects", () => {
    expect(jambSyllabus.subjects.map((subject) => subject.code)).toEqual([
      "use-of-english",
      "mathematics",
      "chemistry",
      "physics",
    ]);
  });

  it("matches the expected topic counts", () => {
    const expectedCounts: Record<string, number> = {
      "use-of-english": 3,
      mathematics: 23,
      chemistry: 18,
      physics: 39,
    };
    for (const subject of jambSyllabus.subjects) {
      expect(subject.topics.length).toBe(expectedCounts[subject.code]);
    }
  });

  it("gives every topic at least one content and one objective", () => {
    for (const subject of jambSyllabus.subjects) {
      for (const topic of subject.topics) {
        expect(topic.contents.length, topic.title).toBeGreaterThan(0);
        expect(topic.objectives.length, topic.title).toBeGreaterThan(0);
      }
    }
  });

  it("keeps objectives unique within each topic", () => {
    for (const subject of jambSyllabus.subjects) {
      for (const topic of subject.topics) {
        const seen = new Set<string>();
        for (const objective of topic.objectives) {
          expect(seen.has(objective), `${topic.title}: ${objective}`).toBe(false);
          seen.add(objective);
        }
      }
    }
  });

  it("records a lastChecked date and general objectives for each subject", () => {
    for (const subject of jambSyllabus.subjects) {
      expect(subject.lastChecked, subject.code).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(subject.generalObjectives.length, subject.code).toBeGreaterThan(0);
    }
  });

  it("validates without issues for the real data", () => {
    expect(validateJambSyllabus()).toEqual([]);
  });

  it("looks up subjects by code and rejects unknown codes", () => {
    expect(getJambSubject("physics")?.subject).toBe("Physics");
    expect(getJambSubject("biology")).toBeUndefined();
  });
});
