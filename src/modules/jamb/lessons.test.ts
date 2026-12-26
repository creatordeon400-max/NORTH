import { describe, expect, it } from "vitest";
import { jambSyllabus } from "./index";
import { getJambLesson } from "./lessons";

const REQUIRED_ELEMENTS = [
  "beginnerExplanation",
  "examinationDepth",
  "workedExamples",
  "commonMistakes",
  "understandingCheck",
  "practice",
  "corrections",
  "summary",
  "nextAction",
] as const;

describe("lesson content model", () => {
  it("derives learning objectives from the syllabus topic", () => {
    const lesson = getJambLesson("mathematics#1");
    expect(lesson.learningObjectives.length).toBeGreaterThan(0);
  });

  it("authored lessons contain all required elements", () => {
    const authoredKeys = ["use-of-english#1", "mathematics#1", "chemistry#1", "physics#1"];
    for (const key of authoredKeys) {
      const lesson = getJambLesson(key);
      expect(lesson.contentStatus).toBe("authored");
      expect(lesson.content).toBeDefined();
      for (const element of REQUIRED_ELEMENTS) {
        expect(lesson.content?.[element], `${key}.${element}`).toBeDefined();
      }
      expect((lesson.content?.workedExamples ?? []).length).toBeGreaterThan(0);
      expect((lesson.content?.commonMistakes ?? []).length).toBeGreaterThan(0);
      expect((lesson.content?.practice ?? []).length).toBeGreaterThan(0);
      expect((lesson.content?.corrections ?? []).length).toBeGreaterThan(0);
    }
  });

  it("marks topics without authored content as needs-authoring", () => {
    const lesson = getJambLesson("mathematics#2");
    expect(lesson.contentStatus).toBe("needs-authoring");
    expect(lesson.content).toBeUndefined();
  });

  it("covers every syllabus topic", () => {
    for (const subject of jambSyllabus.subjects) {
      for (const topic of subject.topics) {
        const lesson = getJambLesson(`${subject.code}#${topic.number}`);
        expect(lesson.topicKey).toBe(`${subject.code}#${topic.number}`);
      }
    }
  });
});
