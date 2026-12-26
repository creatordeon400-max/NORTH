/**
 * Lesson content for the JAMB study system.
 *
 * Every lesson must contain these elements:
 * 1. Learning objectives.
 * 2. Beginner-friendly explanation.
 * 3. Examination-level depth.
 * 4. Worked examples.
 * 5. Common mistakes.
 * 6. Understanding check.
 * 7. Practice.
 * 8. Corrections.
 * 9. Lesson summary.
 * 10. Next action.
 *
 * Only a few topics have authored content. All other topics report
 * `contentStatus: "needs-authoring"`; the UI must show that notice instead of
 * presenting an empty or fabricated lesson as complete.
 */

import { jambSyllabus, type JambSyllabusTopic } from "./index";

export interface WorkedExample {
  title: string;
  steps: string[];
}

export interface LessonCorrection {
  questionId?: string;
  issue: string;
  correction: string;
}

export interface LessonContentWithoutObjectives {
  beginnerExplanation: string;
  examinationDepth: string;
  workedExamples: WorkedExample[];
  commonMistakes: string[];
  understandingCheck: string;
  practice: string[];
  corrections: LessonCorrection[];
  summary: string;
  nextAction: string;
}

export interface JambLesson {
  topicKey: string;
  contentStatus: "authored" | "needs-authoring";
  content?: LessonContentWithoutObjectives;
  learningObjectives: string[];
}

const AUTHORED_TOPIC_KEYS = new Set([
  "use-of-english#1",
  "mathematics#1",
  "chemistry#1",
  "physics#1",
]);

const AUTHORED_CONTENT: Record<string, LessonContentWithoutObjectives> = {
  "use-of-english#1": {
    beginnerExplanation:
      "Comprehension means reading a passage (or a cloze test built from one) and working out what the writer is saying from the whole text.",
    examinationDepth:
      "Candidates must identify main points, implied meaning, grammatical functions of words/phrases/clauses, figurative and idiomatic expressions, and the writer's intentions including mood, attitude and opinion.",
    workedExamples: [
      {
        title: "Find the main idea",
        steps: [
          "Underline the topic sentence of each paragraph.",
          "List the writer's explicit opinions and implied ones.",
          "Write one sentence capturing the main point.",
        ],
      },
    ],
    commonMistakes: [
      "Confusing a fact stated in the passage with an inference.",
      "Ignoring figurative or idiomatic language when checking meaning.",
    ],
    understandingCheck:
      "A cloze test has one passage with a gap; the missing words must fit the context.",
    practice: ["en-passage-1"],
    corrections: [
      {
        questionId: "en-passage-1",
        issue: "Choosing an option that repeats a stated fact instead of the main argument.",
        correction: "Re-read the whole passage and select the option that summarises the writer's overall argument.",
      },
    ],
    summary:
      "Comprehension requires reading the whole passage, identifying main points, implied meaning, grammatical functions and figurative/idiomatic expressions.",
    nextAction: "Attempt the comprehension practice question for this topic.",
  },
  "mathematics#1": {
    beginnerExplanation:
      "Number bases and modular arithmetic study how numbers are written in different bases and what a number means modulo another number.",
    examinationDepth:
      "Candidates must convert between bases, work with modular equations, and use modular arithmetic to find remainders.",
    workedExamples: [
      {
        title: "Convert 25 (base 10) to base 2",
        steps: ["25 = 16 + 8 + 1", "16 = 2^4, 8 = 2^3, 1 = 2^0", "So 25 = 11001 in base 2."],
      },
    ],
    commonMistakes: [
      "Confusing the base with the digit values.",
      "Forgetting to reduce the number modulo the base when finding a remainder.",
    ],
    understandingCheck:
      "The remainder of 25 divided by 4 is 1.",
    practice: ["ma-int-1"],
    corrections: [
      {
        questionId: "ma-int-1",
        issue: "Choosing an option that is not an integer.",
        correction: "Check whether the value is a whole number without a fractional part.",
      },
    ],
    summary:
      "Number bases require conversion between bases; modular arithmetic gives the remainder of a division.",
    nextAction: "Study the next scheduled topic for this subject.",
  },
  "chemistry#1": {
    beginnerExplanation:
      "Separation of mixtures and purification of chemical substances is about physically separating substances and then purifying them chemically.",
    examinationDepth:
      "Candidates must distinguish physical from chemical processes, choose appropriate purification methods, and explain why certain substances are separated.",
    workedExamples: [
      {
        title: "Purify a salt sample by evaporation",
        steps: ["Dissolve the salt in water", "Filter out insoluble impurities", "Evaporate the solution to leave salt crystals."],
      },
    ],
    commonMistakes: [
      "Using a chemical method where only physical separation is possible.",
      "Confusing solutions with pure substances.",
    ],
    understandingCheck:
      "Filtering removes insoluble impurities; evaporation leaves a pure solid.",
    practice: ["ch-base-1"],
    corrections: [
      {
        questionId: "ch-base-1",
        issue: "Choosing a substance that is not a base.",
        correction: "Select the option that is a strong base, such as sodium hydroxide.",
      },
    ],
    summary:
      "Mixtures are separated physically; chemical substances are purified by processes that change composition.",
    nextAction: "Study the next scheduled topic for this subject.",
  },
  "physics#1": {
    beginnerExplanation:
      "Measurements and units cover how length, area, volume, mass and time are measured, and the units used for fundamental and derived quantities.",
    examinationDepth:
      "Candidates must use appropriate instruments, estimate errors, express measurements in standard form, and relate dimensions to units.",
    workedExamples: [
      {
        title: "Use a ruler to measure a length",
        steps: ["Estimate the length in cm", "Use the ruler's smallest division", "Record to the nearest 0.5 cm."],
      },
    ],
    commonMistakes: [
      "Counting the number of marks as the measurement.",
      "Ignoring the precision of the instrument when rounding.",
    ],
    understandingCheck:
      "A 15 cm ruler has a precision of 1 cm; 15.4 cm should be recorded as about 15 cm.",
    practice: ["ph-unit-1"],
    corrections: [
      {
        questionId: "ph-unit-1",
        issue: "Choosing a unit that is not the SI unit of force.",
        correction: "Select the option that gives the SI unit of force: the newton (N).",
      },
    ],
    summary:
      "Measurements must be taken with the right instrument and expressed with the right units and precision.",
    nextAction: "Study the next scheduled topic for this subject.",
  },
};

function findTopicByKey(topicKey: string): JambSyllabusTopic | undefined {
  const [subjectCode, numberText] = topicKey.split("#");
  if (!subjectCode || !numberText) {
    return undefined;
  }
  const subject = jambSyllabus.subjects.find((s) => s.code === subjectCode);
  const number = Number(numberText);
  return subject?.topics.find((t) => t.number === number);
}

export function getJambLesson(topicKey: string): JambLesson {
  const learningObjectives = findTopicByKey(topicKey)?.objectives ?? [];
  if (!AUTHORED_TOPIC_KEYS.has(topicKey)) {
    return { topicKey, contentStatus: "needs-authoring", learningObjectives };
  }
  return {
    topicKey,
    contentStatus: "authored",
    content: AUTHORED_CONTENT[topicKey],
    learningObjectives,
  };
}
