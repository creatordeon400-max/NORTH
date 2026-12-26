export type JambCourseId =
  | "engineering"
  | "medicine-health"
  | "computing"
  | "physical-science"
  | "biological-science"
  | "business-management"
  | "social-science"
  | "arts-humanities"
  | "law"
  | "education"
  | "agriculture-environment"
  | "undecided";

export type JambSubjectRecommendation = { slug: string; name: string; required?: boolean; note?: string };
export type JambCourse = { id: JambCourseId; label: string; description: string; subjects: JambSubjectRecommendation[] };

export const JAMB_COURSES: JambCourse[] = [
  { id: "engineering", label: "Engineering", description: "Mechanical, civil, electrical/electronic, chemical, computer and related engineering courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Mathematics", required: true },
    { slug: "physics", name: "Physics", required: true },
    { slug: "chemistry", name: "Chemistry", required: true },
  ]},
  { id: "medicine-health", label: "Medicine / Health Sciences", description: "Medicine, nursing, pharmacy, medical laboratory science, public health and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "biology", name: "Biology", required: true },
    { slug: "chemistry", name: "Chemistry", required: true },
    { slug: "physics", name: "Physics", required: true },
  ]},
  { id: "computing", label: "Computing / IT", description: "Computer science, software engineering, information systems, cybersecurity and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Mathematics", required: true },
    { slug: "physics", name: "Physics", required: true },
    { slug: "chemistry", name: "Chemistry / Biology / Economics", note: "Common fourth subject; confirm your school." },
  ]},
  { id: "physical-science", label: "Physical Sciences", description: "Physics, chemistry, mathematics, geology, industrial chemistry and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Mathematics", required: true },
    { slug: "physics", name: "Physics", required: true },
    { slug: "chemistry", name: "Chemistry", required: true },
  ]},
  { id: "biological-science", label: "Biological Sciences", description: "Biology, microbiology, biochemistry, zoology, botany and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "biology", name: "Biology", required: true },
    { slug: "chemistry", name: "Chemistry", required: true },
    { slug: "physics", name: "Physics / Mathematics", note: "Common fourth subject; confirm your school." },
  ]},
  { id: "business-management", label: "Business / Management", description: "Accounting, business administration, economics, finance, marketing and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Mathematics", required: true },
    { slug: "economics", name: "Economics", required: true },
    { slug: "government", name: "Government / Commerce / Accounting", note: "Depends on course; confirm your school." },
  ]},
  { id: "social-science", label: "Social Sciences", description: "Political science, sociology, psychology, geography, mass communication and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Mathematics / Economics", note: "Depends on course." },
    { slug: "government", name: "Government / Geography", note: "Depends on course." },
    { slug: "literature", name: "Literature / CRS / Economics", note: "Depends on course; confirm your school." },
  ]},
  { id: "arts-humanities", label: "Arts / Humanities", description: "English, history, linguistics, philosophy, languages, theatre arts and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "literature", name: "Literature in English", note: "Common for many arts courses." },
    { slug: "government", name: "Government / CRS / History", note: "Depends on course." },
    { slug: "economics", name: "A relevant arts subject", note: "Confirm with your chosen school." },
  ]},
  { id: "law", label: "Law", description: "Law and legal studies.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "literature", name: "Literature in English", required: true },
    { slug: "government", name: "Government", required: true },
    { slug: "economics", name: "CRS / IRS / Economics", note: "Common fourth subject; confirm your school." },
  ]},
  { id: "education", label: "Education", description: "Education courses. The best combination depends on your teaching subject.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Teaching-subject subject 1", note: "Pick based on your teaching subject." },
    { slug: "biology", name: "Teaching-subject subject 2", note: "Pick based on your teaching subject." },
    { slug: "chemistry", name: "Teaching-subject subject 3", note: "Pick based on your teaching subject." },
  ]},
  { id: "agriculture-environment", label: "Agriculture / Environment", description: "Agriculture, forestry, environmental science, soil science and related courses.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "chemistry", name: "Chemistry", required: true },
    { slug: "biology", name: "Biology / Agricultural Science", required: true },
    { slug: "mathematics", name: "Mathematics / Physics", note: "Depends on course; confirm your school." },
  ]},
  { id: "undecided", label: "Not sure yet", description: "Start with core subjects while you decide your course.", subjects: [
    { slug: "english", name: "English", required: true, note: "Compulsory for all JAMB candidates." },
    { slug: "mathematics", name: "Mathematics", note: "Useful for many courses." },
    { slug: "biology", name: "Biology", note: "Useful for life/health science courses." },
    { slug: "chemistry", name: "Chemistry", note: "Useful for science courses." },
  ]},
];

export function getJambCourse(id: string | undefined | null): JambCourse | undefined {
  if (!id) return undefined;
  return JAMB_COURSES.find((c) => c.id === id);
}

export function recommendedSubjectSlugsForCourse(id: string | undefined | null): string[] {
  const course = getJambCourse(id);
  if (!course) return ["english", "mathematics", "biology", "chemistry"];
  return course.subjects.map((s) => s.slug);
}
