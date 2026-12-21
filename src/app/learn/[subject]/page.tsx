"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QuestionCard } from "@/components/learning/question-card";
import { FeedbackPanel } from "@/components/learning/feedback-panel";

type Question = {
  id: string;
  prompt: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  explanation: string;
  hint: string;
};

type LessonStep = {
  id: string;
  title: string;
  type: "content" | "question" | "summary";
  content?: string;
  question?: Question;
};

type Lesson = {
  subjectLabel: string;
  title: string;
  strand: string;
  steps: LessonStep[];
  takeaways: string[];
  revisit: string[];
};

const LESSONS: Record<string, Lesson> = {
  english: {
    subjectLabel: "English",
    title: "Introduction to Nouns",
    strand: "Grammar · Words and sentences",
    steps: [
      { id: "step-1", title: "What is a noun?", type: "content", content: "A <strong>noun</strong> names a person, place, thing or idea. In comprehension and writing, nouns tell you exactly who or what a sentence is about." },
      { id: "step-2", title: "Common and proper nouns", type: "content", content: "<strong>Common nouns</strong> name a general type: student, city, book. <strong>Proper nouns</strong> name a specific person, place or organisation: Ada, Lagos, JAMB. Proper nouns begin with a capital letter." },
      { id: "step-3", title: "Check your understanding", type: "question", question: { id: "q-english-1", prompt: "Which word is a <strong>proper noun</strong>?", options: [ { id: "a", text: "school", isCorrect: false }, { id: "b", text: "teacher", isCorrect: false }, { id: "c", text: "Lagos", isCorrect: true }, { id: "d", text: "book", isCorrect: false } ], explanation: "Lagos names a specific place, so it is a proper noun. The other words name general types and are common nouns.", hint: "Look for the word that names one particular place rather than a general type." } },
      { id: "step-4", title: "Nouns in sentences", type: "content", content: "A noun can be the <strong>subject</strong> of a sentence, doing the action, or the <strong>object</strong>, receiving the action. In &ldquo;The student reads a book,&rdquo; student is the subject and book is the object." },
      { id: "step-5", title: "Practice: find the object", type: "question", question: { id: "q-english-2", prompt: "In &ldquo;The student reads a book,&rdquo; which word is the <strong>object</strong>?", options: [ { id: "a", text: "The", isCorrect: false }, { id: "b", text: "student", isCorrect: false }, { id: "c", text: "reads", isCorrect: false }, { id: "d", text: "book", isCorrect: true } ], explanation: "Ask what is being read. The student reads a book, so book receives the action and is the object.", hint: "Find the action first, then ask what or who receives it." } },
      { id: "step-6", title: "Lesson complete", type: "summary" },
    ],
    takeaways: ["Identify nouns as people, places, things or ideas.", "Distinguish common nouns from proper nouns.", "Locate nouns as subjects and objects in a sentence."],
    revisit: ["Capitalisation of proper nouns", "Subject and object in longer sentences"],
  },
  mathematics: {
    subjectLabel: "Mathematics",
    title: "Algebraic Expressions",
    strand: "Algebra · Foundations",
    steps: [
      { id: "step-1", title: "What is an expression?", type: "content", content: "An <strong>algebraic expression</strong> combines numbers, variables and operations. It has no equals sign. For example, 3x + 5 is an expression." },
      { id: "step-2", title: "Terms and coefficients", type: "content", content: "In 3x + 5, the parts separated by + are <strong>terms</strong>. The 3 is the <strong>coefficient</strong> of x because it multiplies the variable; 5 is a constant." },
      { id: "step-3", title: "Check your understanding", type: "question", question: { id: "q-maths-1", prompt: "Which number is the <strong>coefficient</strong> of x in 4x - 7?", options: [ { id: "a", text: "4", isCorrect: true }, { id: "b", text: "x", isCorrect: false }, { id: "c", text: "-7", isCorrect: false }, { id: "d", text: "7", isCorrect: false } ], explanation: "The coefficient is the number multiplying the variable. In 4x - 7, 4 multiplies x.", hint: "The coefficient sits directly beside the variable." } },
      { id: "step-4", title: "Evaluating an expression", type: "content", content: "To <strong>evaluate</strong> an expression, replace the variable with the given value and follow the order of operations. If x = 3, then 2x + 5 becomes 2(3) + 5 = 11." },
      { id: "step-5", title: "Practice: substitute and solve", type: "question", question: { id: "q-maths-2", prompt: "Evaluate 2x + 5 when x = 3.", options: [ { id: "a", text: "8", isCorrect: false }, { id: "b", text: "10", isCorrect: false }, { id: "c", text: "11", isCorrect: true }, { id: "d", text: "13", isCorrect: false } ], explanation: "Substitute 3 for x: 2(3) + 5 = 6 + 5 = 11.", hint: "Multiply before you add." } },
      { id: "step-6", title: "Lesson complete", type: "summary" },
    ],
    takeaways: ["Recognise terms, coefficients and constants.", "Substitute a value for a variable correctly.", "Apply order of operations when evaluating."],
    revisit: ["Like terms", "Negative coefficients"],
  },
  biology: {
    subjectLabel: "Biology",
    title: "Cell Structure",
    strand: "Cell biology · Living systems",
    steps: [
      { id: "step-1", title: "The basic unit of life", type: "content", content: "A <strong>cell</strong> is the smallest unit of life. Some organisms, like bacteria, are one cell; humans are made of trillions of cells with different jobs." },
      { id: "step-2", title: "Plant and animal cells", type: "content", content: "Animal cells have a nucleus, cytoplasm and cell membrane. Plant cells also have a <strong>cell wall</strong> and chloroplasts, which help the plant make food." },
      { id: "step-3", title: "Check your understanding", type: "question", question: { id: "q-biology-1", prompt: "Which structure is found in plant cells but not animal cells?", options: [ { id: "a", text: "Nucleus", isCorrect: false }, { id: "b", text: "Cell membrane", isCorrect: false }, { id: "c", text: "Cell wall", isCorrect: true }, { id: "d", text: "Cytoplasm", isCorrect: false } ], explanation: "Both cell types have a nucleus, membrane and cytoplasm. The cell wall is an extra rigid layer found in plant cells.", hint: "Think of the structure that gives plants extra support." } },
      { id: "step-4", title: "Parts and their jobs", type: "content", content: "Different parts do different jobs. The <strong>nucleus</strong> controls the cell, the membrane controls what enters and leaves, and mitochondria release energy from food." },
      { id: "step-5", title: "Practice: match structure to function", type: "question", question: { id: "q-biology-2", prompt: "Which part controls what enters and leaves a cell?", options: [ { id: "a", text: "Nucleus", isCorrect: false }, { id: "b", text: "Cell membrane", isCorrect: true }, { id: "c", text: "Cell wall", isCorrect: false }, { id: "d", text: "Cytoplasm", isCorrect: false } ], explanation: "The cell membrane is selectively permeable: it decides what can pass in and out of the cell.", hint: "It is the boundary just inside the cell wall in plants." } },
      { id: "step-6", title: "Lesson complete", type: "summary" },
    ],
    takeaways: ["State that the cell is the basic unit of life.", "Compare plant and animal cells.", "Match cell structures to their functions."],
    revisit: ["Chloroplasts and photosynthesis", "Specialised animal cells"],
  },
  chemistry: {
    subjectLabel: "Chemistry",
    title: "Introduction to Atoms",
    strand: "Matter · Atomic structure",
    steps: [
      { id: "step-1", title: "What is an atom?", type: "content", content: "An <strong>atom</strong> is the smallest unit of an element that still keeps that element&rsquo;s identity. Everything around us is made of atoms." },
      { id: "step-2", title: "Elements, compounds and mixtures", type: "content", content: "An <strong>element</strong> contains one type of atom. A <strong>compound</strong> contains two or more elements chemically joined. A <strong>mixture</strong> contains substances that are not chemically joined." },
      { id: "step-3", title: "Check your understanding", type: "question", question: { id: "q-chemistry-1", prompt: "Which of these is an element?", options: [ { id: "a", text: "Water", isCorrect: false }, { id: "b", text: "Oxygen", isCorrect: true }, { id: "c", text: "Salt", isCorrect: false }, { id: "d", text: "Air", isCorrect: false } ], explanation: "Oxygen is made of one type of atom. Water and salt are compounds; air is a mixture.", hint: "An element contains only one kind of atom." } },
      { id: "step-4", title: "Particles in three states", type: "content", content: "In a <strong>solid</strong>, particles are tightly packed and vibrate in place. In a <strong>liquid</strong>, they are close but can slide past each other. In a <strong>gas</strong>, they are far apart and move freely." },
      { id: "step-5", title: "Practice: read the particle model", type: "question", question: { id: "q-chemistry-2", prompt: "Which state has particles far apart and moving freely?", options: [ { id: "a", text: "Solid", isCorrect: false }, { id: "b", text: "Liquid", isCorrect: false }, { id: "c", text: "Gas", isCorrect: true }, { id: "d", text: "Ice", isCorrect: false } ], explanation: "Gas particles have the most space between them and move freely in all directions.", hint: "Think about which state has no fixed shape or volume." } },
      { id: "step-6", title: "Lesson complete", type: "summary" },
    ],
    takeaways: ["Define an atom as the basic unit of an element.", "Distinguish elements, compounds and mixtures.", "Describe particles in solids, liquids and gases."],
    revisit: ["Particle diagrams", "Separation methods for mixtures"],
  },
};

const FALLBACK_SUBJECT = "english";

export default function LessonPlayerPage() {
  const params = useParams();
  const rawSubject = params.subject;
  const subjectKey = typeof rawSubject === "string" ? rawSubject : FALLBACK_SUBJECT;
  const lesson = LESSONS[subjectKey] ?? LESSONS[FALLBACK_SUBJECT];
  const subjectHref = `/learn/${subjectKey in LESSONS ? subjectKey : FALLBACK_SUBJECT}`;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLessonComplete, setIsLessonComplete] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const currentStep = lesson.steps[currentStepIndex];
  const isQuestionStep = currentStep.type === "question";
  const isContentStep = currentStep.type === "content";
  const isLastStep = currentStepIndex === lesson.steps.length - 1;

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const correctCount = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);
  const score = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const handleOptionSelect = useCallback((questionId: string, optionId: string, isCorrect: boolean) => {
    setSelectedOptionId(optionId);
    setIsAnswerCorrect(isCorrect);
    setShowFeedback(true);
    setAnswers((prev) => ({ ...prev, [questionId]: isCorrect }));
  }, []);

  const handleNext = useCallback(() => {
    if (showFeedback && isQuestionStep) {
      setShowFeedback(false);
      setSelectedOptionId(null);
      setIsAnswerCorrect(null);
    }
    if (currentStepIndex < lesson.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsLessonComplete(true);
    }
  }, [currentStepIndex, isQuestionStep, lesson.steps.length, showFeedback]);

  const progressValue = Math.round(((currentStepIndex + 1) / lesson.steps.length) * 100);
  const canContinue = !isQuestionStep || showFeedback;
  const isActionDisabled = isQuestionStep && !selectedOptionId;
  const actionLabel = isQuestionStep && !showFeedback ? "Select an answer" : isLastStep ? "Finish lesson" : "Continue";

  if (isLessonComplete) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b border-border bg-surface">
          <div className="container-shell flex items-center justify-between gap-4 py-4">
            <Link href={subjectHref} className="group inline-flex items-center gap-2 text-sm font-medium text-foreground-muted transition-colors hover:text-north-red">
              <svg className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              Back to {lesson.subjectLabel}
            </Link>
            <span className="north-micro text-north-red">Lesson complete</span>
          </div>
        </div>

        <div className="bg-ink text-paper">
          <div className="container-shell py-14 sm:py-20">
            <p className="eyebrow text-paper/50 before:bg-north-rose">Nice work</p>
            <h1 className="mt-5 font-serif text-[clamp(2.5rem,6vw,4.8rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">
              You finished the lesson.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-paper/65">
              {lesson.title} is done. Here&apos;s how this practice session went.
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="font-serif text-4xl font-bold tracking-[-0.03em] text-white">{score}%</p>
                <p className="mt-2 text-xs font-semibold tracking-[0.12em] text-paper/45 uppercase">Accuracy</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="font-serif text-4xl font-bold tracking-[-0.03em] text-white">
                  {correctCount}<span className="text-paper/35">/{answeredCount}</span>
                </p>
                <p className="mt-2 text-xs font-semibold tracking-[0.12em] text-paper/45 uppercase">Correct answers</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="font-serif text-3xl font-bold tracking-[-0.02em] text-[#f07a7a]">
                  {answeredCount === 0 ? "Started" : correctCount === answeredCount ? "Perfect" : correctCount >= Math.ceil(answeredCount / 2) ? "Solid" : "Keep going"}
                </p>
                <p className="mt-2 text-xs font-semibold tracking-[0.12em] text-paper/45 uppercase">Result</p>
              </div>
            </div>

            <div className="mt-10 grid gap-8 border-t border-white/10 pt-10 lg:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-paper/40 uppercase">What you learned</p>
                <ul className="mt-5 space-y-4">
                  {lesson.takeaways.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-7 text-paper/75">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-north-rose" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-paper/40 uppercase">Worth revisiting</p>
                <ul className="mt-5 space-y-4">
                  {lesson.revisit.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-7 text-paper/75">
                      <span className="mt-0.5 shrink-0 text-north-rose" aria-hidden="true">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/learn" className="btn-primary group">
                Choose another lesson
                <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                Back to dashboard
              </Link>
            </div>
          </div>
        </div>
        <div className="container-shell py-6">
          <p className="text-xs leading-6 text-foreground-muted">
            <span className="font-semibold text-foreground">Demo lesson.</span> Questions and progress are preview data only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-surface/90 backdrop-blur-sm">
        <div className="container-shell py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link href={subjectHref} className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-foreground-muted transition-colors hover:text-north-red" aria-label={`Back to ${lesson.subjectLabel}`}>
                <svg className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
                <span className="hidden sm:inline">{lesson.subjectLabel}</span>
              </Link>
              <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
              <p className="truncate text-sm font-semibold text-foreground">{lesson.title}</p>
            </div>
            <div className="flex items-center gap-4">
              <p className="hidden text-xs font-semibold tabular-nums text-foreground-muted sm:block">
                Step {currentStepIndex + 1} of {lesson.steps.length}
              </p>
              <div className="w-28 sm:w-44">
                <div className="h-1.5 overflow-hidden rounded-full bg-paper-deep">
                  <div className="h-full rounded-full bg-[var(--gradient-red)] transition-all duration-500" style={{ width: `${progressValue}%` }} role="progressbar" aria-valuenow={progressValue} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson progress" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-shell py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10">
          <section className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-north-red-soft px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-north-red uppercase">
                {isQuestionStep ? "Practice" : isContentStep ? "Learn" : "Summary"}
              </span>
              <span className="text-xs text-foreground-muted">{lesson.strand}</span>
            </div>

            <article className="surface-card overflow-hidden">
              <div className="border-b border-border bg-paper/60 px-6 py-6 sm:px-8 sm:py-8">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-foreground-subtle uppercase">
                  Step {String(currentStepIndex + 1).padStart(2, "0")}
                </p>
                <h1 className="mt-3 font-serif text-[clamp(1.75rem,3.8vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground">
                  {currentStep.title}
                </h1>
                <p className="mt-3 text-sm leading-7 text-foreground-muted">
                  {isQuestionStep ? "Choose the best answer. You'll see why right after." : isContentStep ? "Read the idea, then move on when it makes sense." : "Review what you've covered."}
                </p>
              </div>

              <div className="px-6 py-8 sm:px-8 sm:py-10">
                {isContentStep && (
                  <div className="mx-auto max-w-2xl">
                    <div className="text-[1.0625rem] leading-9 text-foreground [&_strong]:font-semibold [&_strong]:text-north-red-deep" dangerouslySetInnerHTML={{ __html: currentStep.content ?? "" }} />
                    <div className="mt-8 flex gap-3 rounded-2xl border border-border bg-paper/70 px-4 py-4">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-north-red-soft text-north-red">
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.5 5 5.5.8-4 3.9.9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-3.9 5.5-.8L12 3z"/></svg>
                      </span>
                      <p className="text-sm leading-7 text-foreground-muted"><span className="font-semibold text-foreground">North tip:</span> Focus on understanding the idea first. The practice comes next.</p>
                    </div>
                  </div>
                )}

                {isQuestionStep && currentStep.question && (
                  <div className="mx-auto max-w-2xl">
                    <QuestionCard question={currentStep.question} selectedOptionId={selectedOptionId} showFeedback={showFeedback} onOptionSelect={handleOptionSelect} />
                    {showFeedback && (
                      <div className="mt-6">
                        <FeedbackPanel isCorrect={isAnswerCorrect ?? false} explanation={currentStep.question.explanation} hint={currentStep.question.hint} />
                      </div>
                    )}
                  </div>
                )}

                {currentStep.type === "summary" && (
                  <div className="mx-auto max-w-2xl">
                    <p className="north-micro text-north-red">Almost there</p>
                    <h2 className="mt-3 font-serif text-2xl font-bold tracking-[-0.02em] text-foreground">You&apos;ve reached the end of this lesson.</h2>
                    <p className="mt-4 text-sm leading-7 text-foreground-muted">Finish to see your result and what to review next.</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4 border-t border-border bg-paper/40 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <p className="text-xs leading-6 text-foreground-muted">
                  {isQuestionStep && !showFeedback ? "Pick an answer to continue." : isLastStep ? "This is the final step." : "Your progress is saved for this session."}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canContinue || isActionDisabled}
                  className="btn-primary group disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:filter-none disabled:transform-none"
                >
                  <span>{actionLabel}</span>
                  <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 group-disabled:translate-x-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </article>
          </section>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="surface-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="north-micro text-foreground-subtle">Lesson map</p>
                  <span className="text-[10px] font-semibold tabular-nums text-north-red">{currentStepIndex + 1}/{lesson.steps.length}</span>
                </div>
                <ol className="mt-4 space-y-1">
                  {lesson.steps.map((step, index) => {
                    const isDone = index < currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    return (
                      <li key={step.id} aria-current={isCurrent ? "step" : undefined}>
                        <div className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${isCurrent ? "bg-north-red-soft" : ""}`}>
                          <span className={[
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                            isDone ? "bg-north-red text-white" : isCurrent ? "bg-surface border border-north-red/30 text-north-red" : "bg-paper text-foreground-subtle",
                          ].join(" ")}>
                            {isDone ? (
                              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 13l4 4L19 7" /></svg>
                            ) : index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className={`truncate text-xs font-medium ${isCurrent ? "text-north-red-deep" : isDone ? "text-foreground" : "text-foreground-muted"}`}>{step.title}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="rounded-2xl border border-border bg-paper/60 p-5">
                <p className="north-micro text-foreground-subtle">How to learn here</p>
                <ul className="mt-4 space-y-3 text-xs leading-6 text-foreground-muted">
                  <li className="flex gap-2"><span className="text-north-red">•</span>Understand the idea before you answer.</li>
                  <li className="flex gap-2"><span className="text-north-red">•</span>Wrong answers are part of learning.</li>
                  <li className="flex gap-2"><span className="text-north-red">•</span>Move at a pace that feels clear.</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}