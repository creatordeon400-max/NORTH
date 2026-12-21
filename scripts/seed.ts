/**
 * NORTH database seed runner.
 * Prerequisites: DATABASE_URL in .env.local, migrations applied.
 *   npm run db:seed
 * Idempotent: existing subjects/programmes/boards/documents are skipped.
 */
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database/client";
import {
  subjects,
  topics,
  lessons,
  lessonSteps,
  learningQuestions,
  learningQuestionOptions,
} from "@/modules/learning/server/schema";
import { PILOT_LESSONS } from "@/modules/learning/server/seed-data";
import { examProgrammes, examProgrammeSubjects } from "@/modules/exams/server/schema";
import { boards } from "@/modules/community/server/schema";
import { legalDocuments, legalDocumentVersions } from "@/modules/legal/server/schema";
import { tutors } from "@/modules/tutor/server/schema";

const DRAFT = (title: string) =>
  `# ${title} — DRAFT\n\nThis document is a draft placeholder. It has NOT been approved or published. Founder-approved wording is required before this document can be enforced.`;

async function seedLessons() {
  for (const [i, item] of PILOT_LESSONS.entries()) {
    let [subject] = await db.select().from(subjects).where(eq(subjects.slug, item.subjectSlug));
    if (!subject) {
      [subject] = await db
        .insert(subjects)
        .values({
          slug: item.subjectSlug,
          name: item.subjectName,
          description: item.subjectDescription,
          colorToken: item.colorToken,
          sortOrder: i,
        })
        .returning();
    }
    let [topic] = await db.select().from(topics).where(eq(topics.slug, item.topicSlug));
    if (!topic) {
      [topic] = await db
        .insert(topics)
        .values({ subjectId: subject.id, slug: item.topicSlug, title: item.topicTitle })
        .returning();
    }
    const existingLesson = await db.select().from(lessons).where(eq(lessons.slug, item.lessonSlug));
    if (existingLesson.length > 0) continue;
    const [lesson] = await db
      .insert(lessons)
      .values({
        subjectId: subject.id,
        topicId: topic.id,
        slug: item.lessonSlug,
        title: item.title,
        strand: item.strand,
        status: "published",
      })
      .returning();
    for (const [sortOrder, step] of item.steps.entries()) {
      let questionId: string | null = null;
      if (step.question) {
        const [q] = await db
          .insert(learningQuestions)
          .values({
            topicId: topic.id,
            promptMd: step.question.prompt,
            explanationMd: step.question.explanation,
            hintMd: step.question.hint,
          })
          .returning();
        questionId = q.id;
        await db.insert(learningQuestionOptions).values(
          step.question.options.map((o, oi) => ({
            questionId: q.id,
            sortOrder: oi,
            text: o.text,
            isCorrect: o.isCorrect,
          })),
        );
      }
      await db.insert(lessonSteps).values({
        lessonId: lesson.id,
        sortOrder,
        kind: step.kind,
        title: step.title,
        bodyMd: step.body ?? null,
        questionId,
      });
    }
  }
}

async function seedProgrammes() {
  const allSubjects = await db.select().from(subjects);
  const programmes: Array<[string, string, boolean]> = [
    ["JAMB", "Joint Admissions and Matriculation Board (Nigeria)", true],
    ["WAEC", "West African Examinations Council", true],
    ["NECO", "National Examinations Council (Nigeria)", true],
    ["BECE", "Basic Education Certificate Examination", false],
    ["KCSE", "Kenya Certificate of Secondary Education", false],
    ["NSC", "National Senior Certificate (South Africa)", false],
    ["CAMBRIDGE", "Cambridge programmes", false],
    ["IB", "International Baccalaureate", false],
    ["SAT", "Scholastic Assessment Test", false],
  ];
  for (const [code, name, isActive] of programmes) {
    let [programme] = await db.select().from(examProgrammes).where(eq(examProgrammes.code, code));
    if (!programme) {
      [programme] = await db.insert(examProgrammes).values({ code, name, isActive }).returning();
    }
    if (isActive) {
      for (const s of allSubjects) {
        await db
          .insert(examProgrammeSubjects)
          .values({ programmeId: programme.id, subjectId: s.id })
          .onConflictDoNothing();
      }
    }
  }
}

async function seedBoardsLegalTutor() {
  const boardRows: Array<[string, string, string]> = [
    ["general", "General", "Introduce yourself and ask anything study-related."],
    ["english-help", "English Help", "Grammar, comprehension and writing help."],
    ["mathematics-help", "Mathematics Help", "Work through maths problems together."],
    ["biology-help", "Biology Help", "Cells, life systems and exam topics."],
    ["chemistry-help", "Chemistry Help", "Atoms, reactions and matter."],
    ["exam-preparation", "Exam Preparation", "JAMB, WAEC and NECO preparation discussion."],
  ];
  for (const [slug, name, description] of boardRows) {
    const existing = await db.select().from(boards).where(eq(boards.slug, slug));
    if (existing.length === 0) await db.insert(boards).values({ slug, name, description });
  }

  const legalRows: Array<[string, string]> = [
    ["terms", "Terms of Service"],
    ["privacy", "Privacy Policy"],
    ["learning", "Learning Terms"],
    ["cookies", "Cookie Notice"],
  ];
  for (const [key, title] of legalRows) {
    let [doc] = await db.select().from(legalDocuments).where(eq(legalDocuments.key, key));
    if (!doc) {
      [doc] = await db.insert(legalDocuments).values({ key, title }).returning();
      await db.insert(legalDocumentVersions).values({
        documentId: doc.id,
        version: 1,
        bodyMd: DRAFT(title),
        status: "draft",
      });
    }
  }

  const existingTutor = await db.select().from(tutors).where(eq(tutors.slug, "terry"));
  if (existingTutor.length === 0) {
    await db.insert(tutors).values({
      slug: "terry",
      name: "Terry",
      roleDescription: "NORTH AI Tutor — subject teacher and study guide.",
      modelPath: "/models/terry/Terry.glb",
      posterPath: "/models/terry/terry-poster.png",
      status: "active",
    });
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required (create .env.local from .env.example).");
  }
  await seedLessons();
  await seedProgrammes();
  await seedBoardsLegalTutor();
  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end();
  });
