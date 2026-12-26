/**
 * JAMB question engine data and grading.
 *
 * Every question records its provenance:
 * - "verified-official-jamb" for verified official JAMB questions (none exist yet;
 *   the official IBASS data is not ingested, so no question uses this label).
 * - "original-north-practice" for original NORTH practice questions.
 * - "demonstration" for demonstration questions.
 *
 * The correct answer is server-side only: client-facing views never include
 * the correct option id or correct numerical value.
 */

import type { SubjectCode } from "./study-plan";

export type QuestionProvenance =
  | "verified-official-jamb"
  | "original-north-practice"
  | "demonstration";

export type QuestionReviewStatus = "draft" | "published";

export type QuestionKind = "multiple-choice" | "numerical";

export interface JambOption {
  id: string;
  text: string;
}

export interface JambQuestion {
  id: string;
  kind: QuestionKind;
  subject: SubjectCode;
  topic: string;
  learningObjectives: string[];
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  passage?: string;
  options?: JambOption[];
  correctOptionId?: string;
  correctValue?: number;
  explanation: string;
  provenance: QuestionProvenance;
  reviewStatus: QuestionReviewStatus;
}

export type SafeJambOption = JambOption;

export type SafeJambQuestion = Omit<JambQuestion, "correctOptionId" | "correctValue"> & {
  options: SafeJambOption[];
};

export function toSafeQuestionView(question: JambQuestion): SafeJambQuestion {
  const safe: SafeJambQuestion = {
    id: question.id,
    kind: question.kind,
    subject: question.subject,
    topic: question.topic,
    learningObjectives: question.learningObjectives,
    difficulty: question.difficulty,
    prompt: question.prompt,
    passage: question.passage,
    options: (question.options ?? []).map((o) => ({ id: o.id, text: o.text })),
    explanation: question.explanation,
    provenance: question.provenance,
    reviewStatus: question.reviewStatus,
  };
  return safe;
}

export type GradeSubmission = { selectedOptionId: string } | { numericalAnswer: number };

export interface GradeResult {
  isCorrect: boolean;
  explanation: string;
  correctOptionId?: string;
  correctValue?: number;
}

export function gradeQuestion(
  question: JambQuestion,
  submission: GradeSubmission,
): GradeResult {
  if (question.kind === "multiple-choice") {
    const selected = "selectedOptionId" in submission ? submission.selectedOptionId : undefined;
    const isCorrect = selected !== undefined && selected === question.correctOptionId;
    return {
      isCorrect,
      explanation: question.explanation,
      correctOptionId: question.correctOptionId,
    };
  }
  const numerical = "numericalAnswer" in submission ? submission.numericalAnswer : undefined;
  const isCorrect = numerical !== undefined && numerical === question.correctValue;
  return {
    isCorrect,
    explanation: question.explanation,
    correctValue: question.correctValue,
  };
}

export const JAMB_QUESTIONS: JambQuestion[] = [
  {
    id: "en-passage-1",
    kind: "multiple-choice",
    subject: "use-of-english",
    topic: "use-of-english#1",
    learningObjectives: ["Comprehension of passages"],
    difficulty: "medium",
    prompt: "In the passage, the writer mainly argues that:",
    passage:
      "A group of secondary school students collected data on the time taken to run a 400 m sprint. They measured three runners over five trials and recorded the best times.",
    options: [
      { id: "a", text: "All three runners have the same best time." },
      { id: "b", text: "One runner is clearly faster than the other two." },
      { id: "c", text: "The data shows that more trials always give a worse time." },
      { id: "d", text: "The passage does not allow a comparison between the runners." },
    ],
    correctOptionId: "b",
    explanation: "The three best times differ, so one runner is clearly faster than the other two.",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
  {
    id: "en-lexis-1",
    kind: "multiple-choice",
    subject: "use-of-english",
    topic: "use-of-english#2",
    learningObjectives: ["Identify words and expressions in their ordinary, figurative and idiomatic contexts"],
    difficulty: "easy",
    prompt: "Which sentence uses 'bank' in its idiomatic sense?",
    options: [
      { id: "a", text: "The bank was closed for the holiday." },
      { id: "b", text: "We sat on the river bank." },
      { id: "c", text: "She works at the bank." },
      { id: "d", text: "The bank account was empty." },
    ],
    correctOptionId: "b",
    explanation: "'Bank' means the side of a river in option b.",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
  {
    id: "ma-int-1",
    kind: "multiple-choice",
    subject: "mathematics",
    topic: "mathematics#1",
    learningObjectives: ["Identify whole numbers and their properties"],
    difficulty: "easy",
    prompt: "Which of the following is an integer?",
    options: [
      { id: "a", text: "3.5" },
      { id: "b", text: "-7" },
      { id: "c", text: "2/3" },
      { id: "d", text: "0.25" },
    ],
    correctOptionId: "b",
    explanation: "Only -7 is a whole number (integer).",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
  {
    id: "ma-linear-1",
    kind: "multiple-choice",
    subject: "mathematics",
    topic: "mathematics#5",
    learningObjectives: ["Identify linear equations"],
    difficulty: "medium",
    prompt: "Which of the following is a linear equation in x?",
    options: [
      { id: "a", text: "2x + 3y = 6" },
      { id: "b", text: "x^2 + 4 = 0" },
      { id: "c", text: "3x^2 + y = 5" },
      { id: "d", text: "xy + x = 7" },
    ],
    correctOptionId: "a",
    explanation: "A linear equation contains only first-degree terms in the variables.",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
  {
    id: "ch-base-1",
    kind: "multiple-choice",
    subject: "chemistry",
    topic: "chemistry#1",
    learningObjectives: ["Identify common substances"],
    difficulty: "easy",
    prompt: "Which of the following is a strong base?",
    options: [
      { id: "a", text: "Sodium hydroxide (NaOH)" },
      { id: "b", text: "Carbon dioxide (CO2)" },
      { id: "c", text: "Methane (CH4)" },
      { id: "d", text: "Oxygen gas (O2)" },
    ],
    correctOptionId: "a",
    explanation: "NaOH is a strong base; CO2, CH4 and O2 are not bases.",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
  {
    id: "ph-unit-1",
    kind: "multiple-choice",
    subject: "physics",
    topic: "physics#1",
    learningObjectives: ["Identify units of physical quantities"],
    difficulty: "easy",
    prompt: "What is the SI unit of force?",
    options: [
      { id: "a", text: "Newton (N)" },
      { id: "b", text: "Joule (J)" },
      { id: "c", text: "Kilogram (kg)" },
      { id: "d", text: "Pascal (Pa)" },
    ],
    correctOptionId: "a",
    explanation: "Force is measured in newtons.",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
  {
    id: "ph-num-1",
    kind: "numerical",
    subject: "physics",
    topic: "physics#4",
    learningObjectives: ["Use v = u + at"],
    difficulty: "medium",
    prompt:
      "A body starts from rest (u = 0) and accelerates at 2 m/s². What is its speed after 5 seconds?",
    correctValue: 10,
    explanation: "v = 0 + 2 × 5 = 10 m/s.",
    provenance: "original-north-practice",
    reviewStatus: "published",
  },
];

export function getJambQuestion(id: string): JambQuestion | undefined {
  return JAMB_QUESTIONS.find((q) => q.id === id);
}

export function getSafeQuestions(): SafeJambQuestion[] {
  return JAMB_QUESTIONS.map(toSafeQuestionView);
}

export function getQuestionsForTopic(topic: string): SafeJambQuestion[] {
  return JAMB_QUESTIONS.filter((q) => q.topic === topic).map(toSafeQuestionView);
}

export function getTopicQuizzes(): { topic: string; questions: SafeJambQuestion[] }[] {
  const byTopic = new Map<string, SafeJambQuestion[]>();
  for (const question of JAMB_QUESTIONS) {
    const list = byTopic.get(question.topic) ?? [];
    list.push(toSafeQuestionView(question));
    byTopic.set(question.topic, list);
  }
  return [...byTopic.entries()].map(([topic, questions]) => ({ topic, questions }));
}
