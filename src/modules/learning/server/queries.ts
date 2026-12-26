import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  learningQuestionOptions,
  learningQuestions,
  lessonSteps,
  lessons,
  subjects,
  topics,
} from "./schema";

/**
 * Read + grading queries for the learning module (server-only by convention:
 * import only from server components, route handlers and server actions).
 *
 * Every client-facing query selects columns explicitly and NEVER includes
 * `learningQuestionOptions.isCorrect`. Correctness is returned only by
 * gradeLearningAnswer after a single submitted option is checked.
 */

export type LessonLink = {
  slug: string;
  title: string;
  topicSlug: string;
  topicTitle: string;
};

export type SubjectSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  colorToken: string;
  sortOrder: number;
  topicCount: number;
  lessonCount: number;
  questionCount: number;
  nextLesson: LessonLink | null;
};

export type LearningCounts = {
  subjects: number;
  topics: number;
  lessons: number;
  questions: number;
};

export type SubjectRef = {
  id: string;
  slug: string;
  name: string;
  description: string;
  colorToken: string;
};

export type TopicSummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  sortOrder: number;
};

export type LessonSummary = {
  id: string;
  slug: string;
  title: string;
  strand: string;
  summary: string;
  estimatedMinutes: number;
  topicId: string | null;
  topicSlug: string | null;
  topicTitle: string | null;
};

export type SubjectOverview = {
  subject: SubjectRef;
  topics: TopicSummary[];
  lessons: LessonSummary[];
  questionCount: number;
};

export type TopicOverview = {
  subject: SubjectRef;
  topic: TopicSummary;
  lessons: LessonSummary[];
};

export type SafeOption = {
  id: string;
  text: string;
};

export type SafeQuestion = {
  id: string;
  promptMd: string;
  options: SafeOption[];
};

export type LessonStepView = {
  id: string;
  sortOrder: number;
  kind: string;
  title: string;
  bodyMd: string | null;
  question: SafeQuestion | null;
};

export type LessonView = {
  subject: Pick<SubjectRef, "slug" | "name" | "description" | "colorToken">;
  topic: Pick<TopicSummary, "slug" | "title" | "summary">;
  lesson: {
    id: string;
    slug: string;
    title: string;
    strand: string;
    summary: string;
    estimatedMinutes: number;
  };
  steps: LessonStepView[];
};

export type PracticeQuestion = {
  stepId: string;
  questionId: string;
  promptMd: string;
  options: SafeOption[];
  lessonSlug: string;
  lessonTitle: string;
  topicSlug: string;
  topicTitle: string;
  strand: string;
};

export type SubjectPractice = {
  subject: Pick<SubjectRef, "slug" | "name" | "description" | "colorToken">;
  lessonCount: number;
  questions: PracticeQuestion[];
};

export type GradeResult = {
  isCorrect: boolean;
  correctOptionId: string;
  explanationMd: string;
  hintMd: string;
};

async function listActiveSubjects(): Promise<SubjectRef[]> {
  return db
    .select({
      id: subjects.id,
      slug: subjects.slug,
      name: subjects.name,
      description: subjects.description,
      colorToken: subjects.colorToken,
    })
    .from(subjects)
    .where(eq(subjects.isActive, true))
    .orderBy(asc(subjects.sortOrder), asc(subjects.name));
}

async function findActiveSubject(slug: string): Promise<SubjectRef | null> {
  const [subject] = await db
    .select({
      id: subjects.id,
      slug: subjects.slug,
      name: subjects.name,
      description: subjects.description,
      colorToken: subjects.colorToken,
    })
    .from(subjects)
    .where(and(eq(subjects.slug, slug), eq(subjects.isActive, true)))
    .limit(1);

  return subject ?? null;
}

async function listPublishedLessonsForSubjects(subjectIds: string[]) {
  if (subjectIds.length === 0) {
    return [];
  }

  return db
    .select({
      id: lessons.id,
      subjectId: lessons.subjectId,
      topicId: lessons.topicId,
      slug: lessons.slug,
      title: lessons.title,
      strand: lessons.strand,
      summary: lessons.summary,
      estimatedMinutes: lessons.estimatedMinutes,
    })
    .from(lessons)
    .where(
      and(inArray(lessons.subjectId, subjectIds), eq(lessons.status, "published")),
    )
    .orderBy(asc(lessons.title));
}

async function countQuestionsByLesson(lessonIds: string[]): Promise<Map<string, Set<string>>> {
  const result = new Map<string, Set<string>>();
  if (lessonIds.length === 0) {
    return result;
  }

  const rows = await db
    .select({
      lessonId: lessonSteps.lessonId,
      questionId: lessonSteps.questionId,
    })
    .from(lessonSteps)
    .where(
      and(
        inArray(lessonSteps.lessonId, lessonIds),
        eq(lessonSteps.kind, "question"),
      ),
    );

  for (const row of rows) {
    if (!row.questionId) continue;
    const set = result.get(row.lessonId) ?? new Set<string>();
    set.add(row.questionId);
    result.set(row.lessonId, set);
  }

  return result;
}

async function listSafeOptions(questionIds: string[]): Promise<Map<string, SafeOption[]>> {
  const result = new Map<string, SafeOption[]>();
  if (questionIds.length === 0) {
    return result;
  }

  // Deliberately excludes isCorrect: safe to pass to client components.
  const rows = await db
    .select({
      id: learningQuestionOptions.id,
      questionId: learningQuestionOptions.questionId,
      text: learningQuestionOptions.text,
    })
    .from(learningQuestionOptions)
    .where(inArray(learningQuestionOptions.questionId, questionIds))
    .orderBy(asc(learningQuestionOptions.sortOrder));

  for (const row of rows) {
    const list = result.get(row.questionId) ?? [];
    list.push({ id: row.id, text: row.text });
    result.set(row.questionId, list);
  }

  return result;
}

export async function listSubjectSummaries(): Promise<SubjectSummary[]> {
  const subjectRows = await db
    .select({
      id: subjects.id,
      slug: subjects.slug,
      name: subjects.name,
      description: subjects.description,
      colorToken: subjects.colorToken,
      sortOrder: subjects.sortOrder,
    })
    .from(subjects)
    .where(eq(subjects.isActive, true))
    .orderBy(asc(subjects.sortOrder), asc(subjects.name));

  if (subjectRows.length === 0) {
    return [];
  }

  const subjectIds = subjectRows.map((subject) => subject.id);

  const topicRows = await db
    .select({
      id: topics.id,
      subjectId: topics.subjectId,
      slug: topics.slug,
      title: topics.title,
      summary: topics.summary,
      sortOrder: topics.sortOrder,
    })
    .from(topics)
    .where(inArray(topics.subjectId, subjectIds))
    .orderBy(asc(topics.sortOrder), asc(topics.title));

  const topicMap = new Map(topicRows.map((topic) => [topic.id, topic]));
  const lessonRows = await listPublishedLessonsForSubjects(subjectIds);
  const questionsByLesson = await countQuestionsByLesson(lessonRows.map((lesson) => lesson.id));

  const lessonSort = (a: (typeof lessonRows)[number], b: (typeof lessonRows)[number]) => {
    const orderA = a.topicId ? (topicMap.get(a.topicId)?.sortOrder ?? 0) : 0;
    const orderB = b.topicId ? (topicMap.get(b.topicId)?.sortOrder ?? 0) : 0;
    return orderA - orderB || a.title.localeCompare(b.title);
  };

  return subjectRows.map((subject) => {
    const subjectTopics = topicRows.filter((topic) => topic.subjectId === subject.id);
    const subjectLessons = lessonRows
      .filter((lesson) => lesson.subjectId === subject.id)
      .sort(lessonSort);

    const questionIds = new Set<string>();
    for (const lesson of subjectLessons) {
      for (const questionId of questionsByLesson.get(lesson.id) ?? []) {
        questionIds.add(questionId);
      }
    }

    const firstLesson = subjectLessons[0] ?? null;
    const firstTopic = firstLesson?.topicId ? topicMap.get(firstLesson.topicId) : undefined;

    return {
      ...subject,
      topicCount: subjectTopics.length,
      lessonCount: subjectLessons.length,
      questionCount: questionIds.size,
      nextLesson: firstLesson
        ? {
            slug: firstLesson.slug,
            title: firstLesson.title,
            topicSlug: firstTopic?.slug ?? "",
            topicTitle: firstTopic?.title ?? "",
          }
        : null,
    };
  });
}

export async function getLearningCounts(): Promise<LearningCounts> {
  const activeSubjects = await listActiveSubjects();
  if (activeSubjects.length === 0) {
    return { subjects: 0, topics: 0, lessons: 0, questions: 0 };
  }

  const subjectIds = activeSubjects.map((subject) => subject.id);

  const topicRows = await db
    .select({ id: topics.id })
    .from(topics)
    .where(inArray(topics.subjectId, subjectIds));

  const lessonRows = await listPublishedLessonsForSubjects(subjectIds);
  const questionsByLesson = await countQuestionsByLesson(lessonRows.map((lesson) => lesson.id));

  const questionIds = new Set<string>();
  for (const set of questionsByLesson.values()) {
    for (const id of set) {
      questionIds.add(id);
    }
  }

  return {
    subjects: activeSubjects.length,
    topics: topicRows.length,
    lessons: lessonRows.length,
    questions: questionIds.size,
  };
}

export async function getSubjectOverview(subjectSlug: string): Promise<SubjectOverview | null> {
  const subject = await findActiveSubject(subjectSlug);
  if (!subject) return null;

  const topicRows = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      title: topics.title,
      summary: topics.summary,
      sortOrder: topics.sortOrder,
    })
    .from(topics)
    .where(eq(topics.subjectId, subject.id))
    .orderBy(asc(topics.sortOrder), asc(topics.title));

  const lessonRows = await db
    .select({
      id: lessons.id,
      slug: lessons.slug,
      title: lessons.title,
      strand: lessons.strand,
      summary: lessons.summary,
      estimatedMinutes: lessons.estimatedMinutes,
      topicId: lessons.topicId,
      topicSlug: topics.slug,
      topicTitle: topics.title,
    })
    .from(lessons)
    .leftJoin(topics, eq(lessons.topicId, topics.id))
    .where(and(eq(lessons.subjectId, subject.id), eq(lessons.status, "published")))
    .orderBy(asc(topics.sortOrder), asc(lessons.title));

  const questionsByLesson = await countQuestionsByLesson(lessonRows.map((lesson) => lesson.id));
  const questionIds = new Set<string>();
  for (const set of questionsByLesson.values()) {
    for (const id of set) questionIds.add(id);
  }

  return {
    subject,
    topics: topicRows,
    lessons: lessonRows,
    questionCount: questionIds.size,
  };
}

export async function getTopicOverview(
  subjectSlug: string,
  topicSlug: string,
): Promise<TopicOverview | null> {
  const subject = await findActiveSubject(subjectSlug);
  if (!subject) return null;

  const [topic] = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      title: topics.title,
      summary: topics.summary,
      sortOrder: topics.sortOrder,
    })
    .from(topics)
    .where(and(eq(topics.subjectId, subject.id), eq(topics.slug, topicSlug)))
    .limit(1);

  if (!topic) return null;

  const lessonRows = await db
    .select({
      id: lessons.id,
      slug: lessons.slug,
      title: lessons.title,
      strand: lessons.strand,
      summary: lessons.summary,
      estimatedMinutes: lessons.estimatedMinutes,
      topicId: lessons.topicId,
      topicSlug: topics.slug,
      topicTitle: topics.title,
    })
    .from(lessons)
    .leftJoin(topics, eq(lessons.topicId, topics.id))
    .where(
      and(
        eq(lessons.subjectId, subject.id),
        eq(lessons.topicId, topic.id),
        eq(lessons.status, "published"),
      ),
    )
    .orderBy(asc(lessons.title));

  return { subject, topic, lessons: lessonRows };
}

export async function getLessonView(
  subjectSlug: string,
  topicSlug: string,
  lessonSlug: string,
): Promise<LessonView | null> {
  const subject = await findActiveSubject(subjectSlug);
  if (!subject) return null;

  const [topic] = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      title: topics.title,
      summary: topics.summary,
    })
    .from(topics)
    .where(and(eq(topics.subjectId, subject.id), eq(topics.slug, topicSlug)))
    .limit(1);

  if (!topic) return null;

  const [lesson] = await db
    .select({
      id: lessons.id,
      slug: lessons.slug,
      title: lessons.title,
      strand: lessons.strand,
      summary: lessons.summary,
      estimatedMinutes: lessons.estimatedMinutes,
    })
    .from(lessons)
    .where(
      and(
        eq(lessons.subjectId, subject.id),
        eq(lessons.topicId, topic.id),
        eq(lessons.slug, lessonSlug),
        eq(lessons.status, "published"),
      ),
    )
    .limit(1);

  if (!lesson) return null;

  const stepRows = await db
    .select({
      id: lessonSteps.id,
      sortOrder: lessonSteps.sortOrder,
      kind: lessonSteps.kind,
      title: lessonSteps.title,
      bodyMd: lessonSteps.bodyMd,
      questionId: lessonSteps.questionId,
      promptMd: learningQuestions.promptMd,
    })
    .from(lessonSteps)
    .leftJoin(learningQuestions, eq(lessonSteps.questionId, learningQuestions.id))
    .where(eq(lessonSteps.lessonId, lesson.id))
    .orderBy(asc(lessonSteps.sortOrder));

  const questionIds = Array.from(
    new Set(
      stepRows
        .map((step) => step.questionId)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  );

  const optionsByQuestion = await listSafeOptions(questionIds);

  const steps: LessonStepView[] = stepRows.map((step) => {
    const hasQuestion =
      step.kind === "question" &&
      typeof step.questionId === "string" &&
      typeof step.promptMd === "string";

    return {
      id: step.id,
      sortOrder: step.sortOrder,
      kind: step.kind,
      title: step.title,
      bodyMd: step.bodyMd,
      question: hasQuestion
        ? {
            id: step.questionId as string,
            promptMd: step.promptMd as string,
            options: optionsByQuestion.get(step.questionId as string) ?? [],
          }
        : null,
    };
  });

  return {
    subject: {
      slug: subject.slug,
      name: subject.name,
      description: subject.description,
      colorToken: subject.colorToken,
    },
    topic: { slug: topic.slug, title: topic.title, summary: topic.summary },
    lesson,
    steps,
  };
}

export async function getSubjectPractice(subjectSlug: string): Promise<SubjectPractice | null> {
  const subject = await findActiveSubject(subjectSlug);
  if (!subject) return null;

  const lessonRows = await db
    .select({
      id: lessons.id,
      slug: lessons.slug,
      title: lessons.title,
      strand: lessons.strand,
      topicSlug: topics.slug,
      topicTitle: topics.title,
    })
    .from(lessons)
    .leftJoin(topics, eq(lessons.topicId, topics.id))
    .where(and(eq(lessons.subjectId, subject.id), eq(lessons.status, "published")))
    .orderBy(asc(topics.sortOrder), asc(lessons.title));

  const lessonIds = lessonRows.map((lesson) => lesson.id);
  if (lessonIds.length === 0) {
    return {
      subject: {
        slug: subject.slug,
        name: subject.name,
        description: subject.description,
        colorToken: subject.colorToken,
      },
      lessonCount: 0,
      questions: [],
    };
  }

  const stepRows = await db
    .select({
      stepId: lessonSteps.id,
      lessonId: lessonSteps.lessonId,
      sortOrder: lessonSteps.sortOrder,
      questionId: lessonSteps.questionId,
      promptMd: learningQuestions.promptMd,
    })
    .from(lessonSteps)
    .innerJoin(learningQuestions, eq(lessonSteps.questionId, learningQuestions.id))
    .where(and(inArray(lessonSteps.lessonId, lessonIds), eq(lessonSteps.kind, "question")));

  const questionIds = Array.from(
    new Set(
      stepRows
        .map((row) => row.questionId)
        .filter((id): id is string => typeof id === "string" && id.length > 0),
    ),
  );
  const optionsByQuestion = await listSafeOptions(questionIds);
  const lessonById = new Map(lessonRows.map((lesson, index) => [lesson.id, { lesson, index }]));

  const questions: PracticeQuestion[] = stepRows
    .filter((row) => row.questionId && typeof row.promptMd === "string")
    .sort((a, b) => {
      const orderA = lessonById.get(a.lessonId)?.index ?? 0;
      const orderB = lessonById.get(b.lessonId)?.index ?? 0;
      return orderA - orderB || a.sortOrder - b.sortOrder;
    })
    .map((row) => {
      const lessonEntry = lessonById.get(row.lessonId);
      const lesson = lessonEntry?.lesson;
      return {
        stepId: row.stepId,
        questionId: row.questionId as string,
        promptMd: row.promptMd as string,
        options: optionsByQuestion.get(row.questionId as string) ?? [],
        lessonSlug: lesson?.slug ?? "",
        lessonTitle: lesson?.title ?? "",
        topicSlug: lesson?.topicSlug ?? "",
        topicTitle: lesson?.topicTitle ?? "",
        strand: lesson?.strand ?? "",
      };
    });

  return {
    subject: {
      slug: subject.slug,
      name: subject.name,
      description: subject.description,
      colorToken: subject.colorToken,
    },
    lessonCount: lessonRows.length,
    questions,
  };
}

export type GradeLearningAnswerInput = {
  stepId: string;
  optionId: string;
};

/**
 * Server-side grading for preview practice. Checks that the option belongs to
 * the question attached to the submitted step and returns correctness only
 * after submission. Read-only: no attempt or progress rows are written.
 */
export async function gradeLearningAnswer({
  stepId,
  optionId,
}: GradeLearningAnswerInput): Promise<GradeResult> {
  const [stepRow] = await db
    .select({
      stepId: lessonSteps.id,
      questionId: lessonSteps.questionId,
      explanationMd: learningQuestions.explanationMd,
      hintMd: learningQuestions.hintMd,
    })
    .from(lessonSteps)
    .innerJoin(learningQuestions, eq(lessonSteps.questionId, learningQuestions.id))
    .innerJoin(lessons, eq(lessonSteps.lessonId, lessons.id))
    .where(
      and(
        eq(lessonSteps.id, stepId),
        eq(lessonSteps.kind, "question"),
        eq(lessons.status, "published"),
      ),
    )
    .limit(1);

  if (!stepRow || !stepRow.questionId) {
    throw new Error("Question step not found.");
  }

  const [selectedOption] = await db
    .select({
      id: learningQuestionOptions.id,
      isCorrect: learningQuestionOptions.isCorrect,
    })
    .from(learningQuestionOptions)
    .where(
      and(
        eq(learningQuestionOptions.id, optionId),
        eq(learningQuestionOptions.questionId, stepRow.questionId),
      ),
    )
    .limit(1);

  if (!selectedOption) {
    throw new Error("Selected option does not belong to this question.");
  }

  const [correctOption] = await db
    .select({ id: learningQuestionOptions.id })
    .from(learningQuestionOptions)
    .where(
      and(
        eq(learningQuestionOptions.questionId, stepRow.questionId),
        eq(learningQuestionOptions.isCorrect, true),
      ),
    )
    .limit(1);

  if (!correctOption) {
    throw new Error("Question has no server-side answer key.");
  }

  return {
    isCorrect: selectedOption.isCorrect,
    correctOptionId: correctOption.id,
    explanationMd: stepRow.explanationMd,
    hintMd: stepRow.hintMd,
  };
}
