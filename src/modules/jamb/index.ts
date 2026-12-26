import syllabusData from "./syllabus-data.json";

export type JambSyllabusTopic = {
  number: number;
  title: string;
  contents: string[];
  objectives: string[];
};

export type JambSyllabusFaq = {
  question: string;
  answer: string;
};

export type JambSyllabusSubject = {
  code: string;
  subject: string;
  sourceUrl: string;
  generalObjectives: string[];
  topics: JambSyllabusTopic[];
  recommendedTexts: string[];
  faqs: JambSyllabusFaq[];
  lastChecked: string | null;
};

export type JambSyllabus = {
  subjects: JambSyllabusSubject[];
};

export const jambSyllabus: JambSyllabus = syllabusData;

const EXPECTED_TOPIC_COUNTS: Record<string, number> = {
  "use-of-english": 3,
  mathematics: 23,
  chemistry: 18,
  physics: 39,
};

export function getJambSubject(code: string): JambSyllabusSubject | undefined {
  return jambSyllabus.subjects.find((subject) => subject.code === code);
}

export type JambSyllabusIssue = {
  subject: string;
  message: string;
};

export function validateJambSyllabus(): JambSyllabusIssue[] {
  const issues: JambSyllabusIssue[] = [];
  for (const subject of jambSyllabus.subjects) {
    const expected = EXPECTED_TOPIC_COUNTS[subject.code];
    if (expected !== undefined && subject.topics.length !== expected) {
      issues.push({
        subject: subject.subject,
        message: `expected ${expected} topics but found ${subject.topics.length}`,
      });
    }
    if (subject.sourceUrl.length === 0) {
      issues.push({ subject: subject.subject, message: "missing sourceUrl" });
    }
    if (subject.generalObjectives.length === 0) {
      issues.push({ subject: subject.subject, message: "missing general objectives" });
    }
    if (subject.lastChecked === null) {
      issues.push({ subject: subject.subject, message: "missing lastChecked verification date" });
    }
    if (subject.topics.length > 0) {
      for (let i = 0; i < subject.topics.length; i++) {
        const topic = subject.topics[i];
        if (topic.number !== i + 1) {
          issues.push({
            subject: subject.subject,
            message: `topic "${topic.title}" has number ${topic.number}, expected ${i + 1}`,
          });
        }
      }
    }
    for (const topic of subject.topics) {
      if (topic.contents.length === 0) {
        issues.push({ subject: subject.subject, message: `topic "${topic.title}" has no contents` });
      }
      if (topic.objectives.length === 0) {
        issues.push({ subject: subject.subject, message: `topic "${topic.title}" has no objectives` });
      }
      const seenInTopic = new Set<string>();
      for (const objective of topic.objectives) {
        if (seenInTopic.has(objective)) {
          issues.push({
            subject: subject.subject,
            message: `duplicate objective "${objective}" in topic "${topic.title}"`,
          });
        }
        seenInTopic.add(objective);
      }
    }
  }
  return issues;
}
