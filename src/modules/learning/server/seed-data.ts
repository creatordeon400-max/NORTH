/**
 * NORTH-authored pilot content, migrated verbatim from the Stage 0A demo
 * lesson player (src/app/learn/[subject]/page.tsx, pre-DB demo). Content
 * strings preserve the demo's inline HTML markup used by the player.
 * These are original NORTH teaching materials — not past-paper content.
 */
export type SeedOption = { text: string; isCorrect: boolean };
export type SeedQuestion = {
  prompt: string;
  explanation: string;
  hint: string;
  options: SeedOption[];
};
export type SeedStep = {
  title: string;
  kind: "content" | "question" | "summary";
  body?: string;
  question?: SeedQuestion;
};
export type SeedLesson = {
  subjectSlug: string;
  subjectName: string;
  subjectDescription: string;
  colorToken: string;
  topicSlug: string;
  topicTitle: string;
  lessonSlug: string;
  title: string;
  strand: string;
  steps: SeedStep[];
};

export const PILOT_LESSONS: SeedLesson[] = [
  {
    subjectSlug: "english",
    subjectName: "English",
    subjectDescription: "Reading, writing, grammar and comprehension.",
    colorToken: "north-red",
    topicSlug: "grammar",
    topicTitle: "Grammar",
    lessonSlug: "introduction-to-nouns",
    title: "Introduction to Nouns",
    strand: "Grammar · Words and sentences",
    steps: [
      { title: "What is a noun?", kind: "content", body: "A <strong>noun</strong> names a person, place, thing or idea. In comprehension and writing, nouns tell you exactly who or what a sentence is about." },
      { title: "Common and proper nouns", kind: "content", body: "<strong>Common nouns</strong> name a general type: student, city, book. <strong>Proper nouns</strong> name a specific person, place or organisation: Ada, Lagos, JAMB. Proper nouns begin with a capital letter." },
      {
        title: "Check your understanding",
        kind: "question",
        question: {
          prompt: "Which word is a <strong>proper noun</strong>?",
          options: [
            { text: "school", isCorrect: false },
            { text: "teacher", isCorrect: false },
            { text: "Lagos", isCorrect: true },
            { text: "book", isCorrect: false },
          ],
          explanation: "Lagos names a specific place, so it is a proper noun. The other words name general types and are common nouns.",
          hint: "Look for the word that names one particular place rather than a general type.",
        },
      },
      { title: "Nouns in sentences", kind: "content", body: "A noun can be the <strong>subject</strong> of a sentence, doing the action, or the <strong>object</strong>, receiving the action. In &ldquo;The student reads a book,&rdquo; student is the subject and book is the object." },
      {
        title: "Practice: find the object",
        kind: "question",
        question: {
          prompt: "In &ldquo;The student reads a book,&rdquo; which word is the <strong>object</strong>?",
          options: [
            { text: "The", isCorrect: false },
            { text: "student", isCorrect: false },
            { text: "reads", isCorrect: false },
            { text: "book", isCorrect: true },
          ],
          explanation: "Ask what is being read. The student reads a book, so book receives the action and is the object.",
          hint: "Find the action first, then ask what or who receives it.",
        },
      },
      { title: "Lesson complete", kind: "summary" },
    ],
  },
  {
    subjectSlug: "mathematics",
    subjectName: "Mathematics",
    subjectDescription: "Algebra, geometry, calculation and problem solving.",
    colorToken: "subject-mathematics",
    topicSlug: "algebra",
    topicTitle: "Algebra",
    lessonSlug: "algebraic-expressions",
    title: "Algebraic Expressions",
    strand: "Algebra · Foundations",
    steps: [
      { title: "What is an expression?", kind: "content", body: "An <strong>algebraic expression</strong> combines numbers, variables and operations. It has no equals sign. For example, 3x + 5 is an expression." },
      { title: "Terms and coefficients", kind: "content", body: "In 3x + 5, the parts separated by + are <strong>terms</strong>. The 3 is the <strong>coefficient</strong> of x because it multiplies the variable; 5 is a constant." },
      {
        title: "Check your understanding",
        kind: "question",
        question: {
          prompt: "Which number is the <strong>coefficient</strong> of x in 4x - 7?",
          options: [
            { text: "4", isCorrect: true },
            { text: "x", isCorrect: false },
            { text: "-7", isCorrect: false },
            { text: "7", isCorrect: false },
          ],
          explanation: "The coefficient is the number multiplying the variable. In 4x - 7, 4 multiplies x.",
          hint: "The coefficient sits directly beside the variable.",
        },
      },
      { title: "Evaluating an expression", kind: "content", body: "To <strong>evaluate</strong> an expression, replace the variable with the given value and follow the order of operations. If x = 3, then 2x + 5 becomes 2(3) + 5 = 11." },
      {
        title: "Practice: substitute and solve",
        kind: "question",
        question: {
          prompt: "Evaluate 2x + 5 when x = 3.",
          options: [
            { text: "8", isCorrect: false },
            { text: "10", isCorrect: false },
            { text: "11", isCorrect: true },
            { text: "13", isCorrect: false },
          ],
          explanation: "Substitute 3 for x: 2(3) + 5 = 6 + 5 = 11.",
          hint: "Multiply before you add.",
        },
      },
      { title: "Lesson complete", kind: "summary" },
    ],
  },
  {
    subjectSlug: "biology",
    subjectName: "Biology",
    subjectDescription: "Life sciences, cells and living systems.",
    colorToken: "subject-biology",
    topicSlug: "cell-biology",
    topicTitle: "Cell Biology",
    lessonSlug: "cell-structure",
    title: "Cell Structure",
    strand: "Cell biology · Living systems",
    steps: [
      { title: "The basic unit of life", kind: "content", body: "A <strong>cell</strong> is the smallest unit of life. Some organisms, like bacteria, are one cell; humans are made of trillions of cells with different jobs." },
      { title: "Plant and animal cells", kind: "content", body: "Animal cells have a nucleus, cytoplasm and cell membrane. Plant cells also have a <strong>cell wall</strong> and chloroplasts, which help the plant make food." },
      {
        title: "Check your understanding",
        kind: "question",
        question: {
          prompt: "Which structure is found in plant cells but not animal cells?",
          options: [
            { text: "Nucleus", isCorrect: false },
            { text: "Cell membrane", isCorrect: false },
            { text: "Cell wall", isCorrect: true },
            { text: "Cytoplasm", isCorrect: false },
          ],
          explanation: "Both cell types have a nucleus, membrane and cytoplasm. The cell wall is an extra rigid layer found in plant cells.",
          hint: "Think of the structure that gives plants extra support.",
        },
      },
      { title: "Parts and their jobs", kind: "content", body: "Different parts do different jobs. The <strong>nucleus</strong> controls the cell, the membrane controls what enters and leaves, and mitochondria release energy from food." },
      {
        title: "Practice: match structure to function",
        kind: "question",
        question: {
          prompt: "Which part controls what enters and leaves a cell?",
          options: [
            { text: "Nucleus", isCorrect: false },
            { text: "Cell membrane", isCorrect: true },
            { text: "Cell wall", isCorrect: false },
            { text: "Cytoplasm", isCorrect: false },
          ],
          explanation: "The cell membrane is selectively permeable: it decides what can pass in and out of the cell.",
          hint: "It is the boundary just inside the cell wall in plants.",
        },
      },
      { title: "Lesson complete", kind: "summary" },
    ],
  },
  {
    subjectSlug: "chemistry",
    subjectName: "Chemistry",
    subjectDescription: "Atoms, elements, reactions and matter.",
    colorToken: "subject-chemistry",
    topicSlug: "atomic-structure",
    topicTitle: "Atomic Structure",
    lessonSlug: "introduction-to-atoms",
    title: "Introduction to Atoms",
    strand: "Matter · Atomic structure",
    steps: [
      { title: "What is an atom?", kind: "content", body: "An <strong>atom</strong> is the smallest unit of an element that still keeps that element&rsquo;s identity. Everything around us is made of atoms." },
      { title: "Elements, compounds and mixtures", kind: "content", body: "An <strong>element</strong> contains one type of atom. A <strong>compound</strong> contains two or more elements chemically joined. A <strong>mixture</strong> contains substances that are not chemically joined." },
      {
        title: "Check your understanding",
        kind: "question",
        question: {
          prompt: "Which of these is an element?",
          options: [
            { text: "Water", isCorrect: false },
            { text: "Oxygen", isCorrect: true },
            { text: "Salt", isCorrect: false },
            { text: "Air", isCorrect: false },
          ],
          explanation: "Oxygen is made of one type of atom. Water and salt are compounds; air is a mixture.",
          hint: "An element contains only one kind of atom.",
        },
      },
      { title: "Particles in three states", kind: "content", body: "In a <strong>solid</strong>, particles are tightly packed and vibrate in place. In a <strong>liquid</strong>, they are close but can slide past each other. In a <strong>gas</strong>, they are far apart and move freely." },
      {
        title: "Practice: read the particle model",
        kind: "question",
        question: {
          prompt: "Which state has particles far apart and moving freely?",
          options: [
            { text: "Solid", isCorrect: false },
            { text: "Liquid", isCorrect: false },
            { text: "Gas", isCorrect: true },
            { text: "Ice", isCorrect: false },
          ],
          explanation: "Gas particles have the most space between them and move freely in all directions.",
          hint: "Think about which state has no fixed shape or volume.",
        },
      },
      { title: "Lesson complete", kind: "summary" },
    ],
  },
];
