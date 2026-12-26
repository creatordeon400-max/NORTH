import { describe, expect, it } from "vitest";
import {
  JAMB_QUESTIONS,
  getJambQuestion,
  getQuestionsForTopic,
  getSafeQuestions,
  getTopicQuizzes,
  gradeQuestion,
  toSafeQuestionView,
} from "./questions";

describe("question engine", () => {
  it("exposes only safe views: no correct option id or correct value", () => {
    for (const question of JAMB_QUESTIONS) {
      const safe = toSafeQuestionView(question);
      expect(safe).not.toHaveProperty("correctOptionId");
      expect(safe).not.toHaveProperty("correctValue");
      expect(question.correctOptionId === undefined || question.correctOptionId).toBeTruthy();
    }
    const safe = getSafeQuestions();
    expect(safe).toHaveLength(JAMB_QUESTIONS.length);
    expect(safe.every((q) => !("correctOptionId" in q))).toBe(true);
  });

  it("grades multiple-choice questions correctly", () => {
    const question = getJambQuestion("ma-int-1")!;
    const correct = gradeQuestion(question, { selectedOptionId: "b" });
    expect(correct.isCorrect).toBe(true);
    const wrong = gradeQuestion(question, { selectedOptionId: "a" });
    expect(wrong.isCorrect).toBe(false);
    expect(wrong.explanation).toBe(question.explanation);
    expect(wrong.correctOptionId).toBe("b");
  });

  it("grades numerical questions by value", () => {
    const question = getJambQuestion("ph-num-1")!;
    const correct = gradeQuestion(question, { numericalAnswer: 10 });
    expect(correct.isCorrect).toBe(true);
    const wrong = gradeQuestion(question, { numericalAnswer: 9 });
    expect(wrong.isCorrect).toBe(false);
    expect(wrong.correctValue).toBe(10);
  });

  it("filters questions by topic", () => {
    const list = getQuestionsForTopic("mathematics#1");
    expect(list.map((q) => q.id)).toEqual(["ma-int-1"]);
  });

  it("groups questions into topic quizzes", () => {
    const quizzes = getTopicQuizzes();
    expect(quizzes.length).toBeGreaterThan(0);
    for (const quiz of quizzes) {
      for (const q of quiz.questions) {
        expect(q.topic).toBe(quiz.topic);
      }
    }
  });

  it("records provenance for every question", () => {
    for (const question of JAMB_QUESTIONS) {
      expect(["original-north-practice", "demonstration"]).toContain(question.provenance);
      expect(question.provenance).not.toBe("verified-official-jamb");
    }
  });
});
