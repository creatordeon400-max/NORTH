export type EducationStageId =
  | "primary" | "junior-secondary" | "senior-secondary" | "sixth-form" | "college" | "polytechnic"
  | "university" | "vocational-technical" | "postgraduate" | "professional-development" | "lifelong-learning";

export type EducationStage = {
  id: EducationStageId; label: string; description: string; supportsJamb?: boolean;
  fields: { showInstitution?: boolean; showFaculty?: boolean; showDepartment?: boolean; showProgramme?: boolean; showLevel?: boolean; showClass?: boolean; showExamGoals?: boolean; showCourses?: boolean; showSkills?: boolean; };
};

export const EDUCATION_STAGES: EducationStage[] = [
  { id: "primary", label: "Primary", description: "Foundational literacy, numeracy and science.", fields: { showClass: true, showCourses: true } },
  { id: "junior-secondary", label: "Junior Secondary", description: "Broad lower-secondary subjects and skills.", fields: { showClass: true, showCourses: true, showExamGoals: true } },
  { id: "senior-secondary", label: "Senior Secondary", description: "SS1-SS3 subjects and exam pathways (JAMB/WAEC/NECO).", supportsJamb: true, fields: { showClass: true, showCourses: true, showExamGoals: true } },
  { id: "sixth-form", label: "Sixth Form", description: "Advanced pre-university study.", fields: { showInstitution: true, showProgramme: true, showCourses: true, showExamGoals: true } },
  { id: "college", label: "College", description: "College programmes and certificates.", fields: { showInstitution: true, showProgramme: true, showLevel: true, showCourses: true } },
  { id: "polytechnic", label: "Polytechnic", description: "ND/HND and technical programmes.", fields: { showInstitution: true, showFaculty: true, showDepartment: true, showProgramme: true, showLevel: true, showCourses: true } },
  { id: "university", label: "University", description: "Undergraduate degrees and courses.", fields: { showInstitution: true, showFaculty: true, showDepartment: true, showProgramme: true, showLevel: true, showCourses: true, showExamGoals: true } },
  { id: "vocational-technical", label: "Vocational & Technical Education", description: "Skills, trades and practical competencies.", fields: { showInstitution: true, showProgramme: true, showLevel: true, showSkills: true, showCourses: true } },
  { id: "postgraduate", label: "Postgraduate", description: "Masters, PhD and advanced research study.", fields: { showInstitution: true, showFaculty: true, showDepartment: true, showProgramme: true, showLevel: true, showCourses: true } },
  { id: "professional-development", label: "Professional Development", description: "Career and professional upskilling.", fields: { showProgramme: true, showCourses: true, showSkills: true } },
  { id: "lifelong-learning", label: "Lifelong Learning", description: "Personal learning at any pace.", fields: { showCourses: true, showSkills: true } },
];

export type AcademicField = { id: string; label: string; description: string };
export const ACADEMIC_FIELDS: AcademicField[] = [
  { id: "engineering", label: "Engineering", description: "Design, build and maintain systems, structures and machines." },
  { id: "physical-sciences", label: "Physical Sciences", description: "Physics, chemistry, mathematics and earth sciences." },
  { id: "biological-sciences", label: "Biological Sciences", description: "Life sciences from molecules to ecosystems." },
  { id: "medicine-health", label: "Medicine & Health Sciences", description: "Clinical, diagnostic and public health disciplines." },
  { id: "computing-technology", label: "Computing & Technology", description: "Software, data, networks and intelligent systems." },
  { id: "law", label: "Law", description: "Legal systems, rights, justice and governance." },
  { id: "management-sciences", label: "Management Sciences", description: "Business, finance, accounting and management." },
  { id: "social-sciences", label: "Social Sciences", description: "Society, behaviour, politics and human systems." },
  { id: "arts-humanities", label: "Arts & Humanities", description: "Language, history, philosophy and creative expression." },
  { id: "education", label: "Education", description: "Teaching, curriculum and educational leadership." },
  { id: "agriculture", label: "Agriculture", description: "Food systems, crops, animals and agribusiness." },
  { id: "architecture-built-environment", label: "Architecture & Built Environment", description: "Design and construction of buildings and cities." },
  { id: "environmental-sciences", label: "Environmental Sciences", description: "Environment, climate and sustainability." },
  { id: "creative-arts", label: "Creative Arts", description: "Visual, performing and digital arts." },
  { id: "professional-vocational", label: "Professional & Vocational Studies", description: "Applied trades and professional practice." },
];

export type Programme = { id: string; label: string };
export type Department = { id: string; label: string; programmes: Programme[] };
export type Faculty = { id: string; fieldId: string; label: string; departments: Department[] };

export const FACULTIES: Faculty[] = [
  { id: "engineering", fieldId: "engineering", label: "Faculty of Engineering", departments: [
    { id: "mechanical-engineering", label: "Mechanical Engineering", programmes: [{ id: "beng-mechanical", label: "B.Eng Mechanical Engineering" }] },
    { id: "electrical-electronic-engineering", label: "Electrical/Electronic Engineering", programmes: [{ id: "beng-electrical", label: "B.Eng Electrical/Electronic Engineering" }] },
    { id: "civil-engineering", label: "Civil Engineering", programmes: [{ id: "beng-civil", label: "B.Eng Civil Engineering" }] },
    { id: "computer-engineering", label: "Computer Engineering", programmes: [{ id: "beng-computer", label: "B.Eng Computer Engineering" }] },
    { id: "chemical-engineering", label: "Chemical Engineering", programmes: [{ id: "beng-chemical", label: "B.Eng Chemical Engineering" }] },
    { id: "mechatronics-engineering", label: "Mechatronics Engineering", programmes: [{ id: "beng-mechatronics", label: "B.Eng Mechatronics Engineering" }] },
    { id: "petroleum-engineering", label: "Petroleum Engineering", programmes: [{ id: "beng-petroleum", label: "B.Eng Petroleum Engineering" }] },
    { id: "biomedical-engineering", label: "Biomedical Engineering", programmes: [{ id: "beng-biomedical", label: "B.Eng Biomedical Engineering" }] },
  ]},
  { id: "physical-sciences", fieldId: "physical-sciences", label: "Faculty of Physical Sciences", departments: [
    { id: "mathematics", label: "Mathematics", programmes: [{ id: "bsc-mathematics", label: "B.Sc Mathematics" }] },
    { id: "physics", label: "Physics", programmes: [{ id: "bsc-physics", label: "B.Sc Physics" }] },
    { id: "chemistry", label: "Chemistry", programmes: [{ id: "bsc-chemistry", label: "B.Sc Chemistry" }] },
    { id: "geology", label: "Geology", programmes: [{ id: "bsc-geology", label: "B.Sc Geology" }] },
    { id: "statistics", label: "Statistics", programmes: [{ id: "bsc-statistics", label: "B.Sc Statistics" }] },
  ]},
  { id: "biological-sciences", fieldId: "biological-sciences", label: "Faculty of Biological Sciences", departments: [
    { id: "biology", label: "Biology", programmes: [{ id: "bsc-biology", label: "B.Sc Biology" }] },
    { id: "microbiology", label: "Microbiology", programmes: [{ id: "bsc-microbiology", label: "B.Sc Microbiology" }] },
    { id: "biochemistry", label: "Biochemistry", programmes: [{ id: "bsc-biochemistry", label: "B.Sc Biochemistry" }] },
  ]},
  { id: "medicine-health", fieldId: "medicine-health", label: "College of Medicine & Health Sciences", departments: [
    { id: "medicine-surgery", label: "Medicine and Surgery", programmes: [{ id: "mbbs", label: "MBBS Medicine and Surgery" }] },
    { id: "nursing", label: "Nursing", programmes: [{ id: "bns-nursing", label: "B.NSc Nursing Science" }] },
    { id: "pharmacy", label: "Pharmacy", programmes: [{ id: "pharmd", label: "Pharm.D Pharmacy" }] },
    { id: "medical-laboratory-science", label: "Medical Laboratory Science", programmes: [{ id: "bmls", label: "B.MLS Medical Laboratory Science" }] },
    { id: "public-health", label: "Public Health", programmes: [{ id: "bsc-public-health", label: "B.Sc Public Health" }] },
    { id: "physiotherapy", label: "Physiotherapy", programmes: [{ id: "dpt", label: "Doctor of Physiotherapy" }] },
  ]},
  { id: "computing-technology", fieldId: "computing-technology", label: "Faculty of Computing", departments: [
    { id: "computer-science", label: "Computer Science", programmes: [{ id: "bsc-computer-science", label: "B.Sc Computer Science" }] },
    { id: "software-engineering", label: "Software Engineering", programmes: [{ id: "bsc-software-engineering", label: "B.Sc Software Engineering" }] },
    { id: "information-technology", label: "Information Technology", programmes: [{ id: "bsc-information-technology", label: "B.Sc Information Technology" }] },
    { id: "cybersecurity", label: "Cybersecurity", programmes: [{ id: "bsc-cybersecurity", label: "B.Sc Cybersecurity" }] },
    { id: "data-science", label: "Data Science", programmes: [{ id: "bsc-data-science", label: "B.Sc Data Science" }] },
  ]},
  { id: "law", fieldId: "law", label: "Faculty of Law", departments: [{ id: "private-public-law", label: "Law", programmes: [{ id: "llb-law", label: "LL.B Law" }] }] },
  { id: "management-sciences", fieldId: "management-sciences", label: "Faculty of Management Sciences", departments: [
    { id: "accounting", label: "Accounting", programmes: [{ id: "bsc-accounting", label: "B.Sc Accounting" }] },
    { id: "economics", label: "Economics", programmes: [{ id: "bsc-economics", label: "B.Sc Economics" }] },
    { id: "finance", label: "Finance", programmes: [{ id: "bsc-finance", label: "B.Sc Finance" }] },
    { id: "business-administration", label: "Business Administration", programmes: [{ id: "bsc-business-administration", label: "B.Sc Business Administration" }] },
    { id: "marketing", label: "Marketing", programmes: [{ id: "bsc-marketing", label: "B.Sc Marketing" }] },
  ]},
  { id: "social-sciences", fieldId: "social-sciences", label: "Faculty of Social Sciences", departments: [
    { id: "political-science", label: "Political Science", programmes: [{ id: "bsc-political-science", label: "B.Sc Political Science" }] },
    { id: "sociology", label: "Sociology", programmes: [{ id: "bsc-sociology", label: "B.Sc Sociology" }] },
    { id: "psychology", label: "Psychology", programmes: [{ id: "bsc-psychology", label: "B.Sc Psychology" }] },
  ]},
  { id: "arts-humanities", fieldId: "arts-humanities", label: "Faculty of Arts & Humanities", departments: [
    { id: "english", label: "English & Literary Studies", programmes: [{ id: "ba-english", label: "B.A English" }] },
    { id: "history", label: "History & International Studies", programmes: [{ id: "ba-history", label: "B.A History" }] },
    { id: "philosophy", label: "Philosophy", programmes: [{ id: "ba-philosophy", label: "B.A Philosophy" }] },
    { id: "languages", label: "Languages & Linguistics", programmes: [{ id: "ba-linguistics", label: "B.A Linguistics" }] },
  ]},
  { id: "education", fieldId: "education", label: "Faculty of Education", departments: [
    { id: "science-education", label: "Science Education", programmes: [{ id: "bed-science-education", label: "B.Ed Science Education" }] },
    { id: "arts-education", label: "Arts & Social Science Education", programmes: [{ id: "bed-arts-education", label: "B.Ed Arts Education" }] },
    { id: "educational-foundations", label: "Educational Foundations", programmes: [{ id: "bed-educational-foundations", label: "B.Ed Educational Foundations" }] },
  ]},
  { id: "agriculture", fieldId: "agriculture", label: "Faculty of Agriculture", departments: [
    { id: "crop-science", label: "Crop Science", programmes: [{ id: "bsc-crop-science", label: "B.Agric Crop Science" }] },
    { id: "animal-science", label: "Animal Science", programmes: [{ id: "bsc-animal-science", label: "B.Agric Animal Science" }] },
    { id: "agricultural-economics", label: "Agricultural Economics", programmes: [{ id: "bsc-agric-economics", label: "B.Agric Agricultural Economics" }] },
  ]},
  { id: "architecture-built-environment", fieldId: "architecture-built-environment", label: "Faculty of Environmental Design", departments: [
    { id: "architecture", label: "Architecture", programmes: [{ id: "bsc-architecture", label: "B.Sc Architecture" }] },
    { id: "quantity-surveying", label: "Quantity Surveying", programmes: [{ id: "bsc-quantity-surveying", label: "B.Sc Quantity Surveying" }] },
    { id: "urban-planning", label: "Urban & Regional Planning", programmes: [{ id: "bsc-urban-planning", label: "B.Sc Urban & Regional Planning" }] },
  ]},
  { id: "environmental-sciences", fieldId: "environmental-sciences", label: "Faculty of Environmental Sciences", departments: [
    { id: "environmental-management", label: "Environmental Management", programmes: [{ id: "bsc-environmental-management", label: "B.Sc Environmental Management" }] },
  ]},
  { id: "creative-arts", fieldId: "creative-arts", label: "Faculty of Creative Arts", departments: [
    { id: "fine-applied-arts", label: "Fine & Applied Arts", programmes: [{ id: "ba-fine-arts", label: "B.A Fine & Applied Arts" }] },
    { id: "music", label: "Music", programmes: [{ id: "ba-music", label: "B.A Music" }] },
  ]},
  { id: "professional-vocational", fieldId: "professional-vocational", label: "School of Vocational & Technical Studies", departments: [
    { id: "electrical-installation", label: "Electrical Installation", programmes: [{ id: "nd-electrical-installation", label: "ND Electrical Installation" }] },
    { id: "welding-fabrication", label: "Welding & Fabrication", programmes: [{ id: "nd-welding", label: "ND Welding & Fabrication" }] },
    { id: "building-technology", label: "Building Technology", programmes: [{ id: "nd-building-technology", label: "ND Building Technology" }] },
  ]},
];

export const COURSE_LIBRARY: { id: string; label: string; fieldId: string; kind: "subject" | "course"; note?: string }[] = [
  // Mathematics
  { id: "algebra", label: "Algebra", fieldId: "physical-sciences", kind: "subject" },
  { id: "geometry", label: "Geometry", fieldId: "physical-sciences", kind: "subject" },
  { id: "calculus", label: "Calculus", fieldId: "physical-sciences", kind: "course" },
  { id: "statistics", label: "Statistics", fieldId: "physical-sciences", kind: "subject" },
  { id: "probability", label: "Probability", fieldId: "physical-sciences", kind: "subject" },
  { id: "mathematics", label: "Mathematics", fieldId: "physical-sciences", kind: "subject" },
  { id: "further-mathematics", label: "Further Mathematics", fieldId: "physical-sciences", kind: "subject" },
  { id: "linear-algebra", label: "Linear Algebra", fieldId: "physical-sciences", kind: "course" },
  { id: "differential-equations", label: "Differential Equations", fieldId: "physical-sciences", kind: "course" },
  { id: "engineering-mathematics", label: "Engineering Mathematics", fieldId: "engineering", kind: "course" },
  // Sciences
  { id: "physics", label: "Physics", fieldId: "physical-sciences", kind: "subject" },
  { id: "chemistry", label: "Chemistry", fieldId: "physical-sciences", kind: "subject" },
  { id: "biology", label: "Biology", fieldId: "biological-sciences", kind: "subject" },
  { id: "geography", label: "Geography", fieldId: "environmental-sciences", kind: "subject" },
  { id: "agricultural-science", label: "Agricultural Science", fieldId: "agriculture", kind: "subject" },
  { id: "environmental-science", label: "Environmental Science", fieldId: "environmental-sciences", kind: "course" },
  { id: "anatomy", label: "Anatomy", fieldId: "medicine-health", kind: "course" },
  { id: "physiology", label: "Physiology", fieldId: "medicine-health", kind: "course" },
  { id: "biochemistry", label: "Biochemistry", fieldId: "biological-sciences", kind: "course" },
  { id: "microbiology", label: "Microbiology", fieldId: "biological-sciences", kind: "course" },
  // Engineering
  { id: "engineering-drawing", label: "Engineering Drawing", fieldId: "engineering", kind: "course" },
  { id: "mechanics", label: "Mechanics", fieldId: "engineering", kind: "course" },
  { id: "thermodynamics", label: "Thermodynamics", fieldId: "engineering", kind: "course" },
  { id: "fluid-mechanics", label: "Fluid Mechanics", fieldId: "engineering", kind: "course" },
  { id: "materials-science", label: "Materials Science", fieldId: "engineering", kind: "course" },
  { id: "circuit-theory", label: "Circuit Theory", fieldId: "engineering", kind: "course" },
  { id: "control-systems", label: "Control Systems", fieldId: "engineering", kind: "course" },
  { id: "manufacturing-processes", label: "Manufacturing Processes", fieldId: "engineering", kind: "course" },
  { id: "machine-design", label: "Machine Design", fieldId: "engineering", kind: "course" },
  { id: "heat-transfer", label: "Heat Transfer", fieldId: "engineering", kind: "course" },
  { id: "structural-analysis", label: "Structural Analysis", fieldId: "engineering", kind: "course" },
  { id: "geotechnical-engineering", label: "Geotechnical Engineering", fieldId: "engineering", kind: "course" },
  { id: "hydraulics", label: "Hydraulics", fieldId: "engineering", kind: "course" },
  { id: "transportation-engineering", label: "Transportation Engineering", fieldId: "engineering", kind: "course" },
  { id: "electronics", label: "Electronics", fieldId: "engineering", kind: "course" },
  { id: "electromagnetics", label: "Electromagnetics", fieldId: "engineering", kind: "course" },
  { id: "power-systems", label: "Power Systems", fieldId: "engineering", kind: "course" },
  { id: "digital-logic", label: "Digital Logic", fieldId: "engineering", kind: "course" },
  { id: "computer-architecture", label: "Computer Architecture", fieldId: "computing-technology", kind: "course" },
  { id: "engineering-design", label: "Engineering Design", fieldId: "engineering", kind: "course" },
  { id: "electrical-principles", label: "Electrical Principles", fieldId: "engineering", kind: "course" },
  // Computing
  { id: "programming", label: "Programming", fieldId: "computing-technology", kind: "course" },
  { id: "algorithms", label: "Algorithms", fieldId: "computing-technology", kind: "course" },
  { id: "data-structures", label: "Data Structures", fieldId: "computing-technology", kind: "course" },
  { id: "databases", label: "Databases", fieldId: "computing-technology", kind: "course" },
  { id: "networks", label: "Computer Networks", fieldId: "computing-technology", kind: "course" },
  { id: "cybersecurity", label: "Cybersecurity", fieldId: "computing-technology", kind: "course" },
  { id: "ai", label: "Artificial Intelligence", fieldId: "computing-technology", kind: "course" },
  { id: "machine-learning", label: "Machine Learning", fieldId: "computing-technology", kind: "course" },
  { id: "software-engineering", label: "Software Engineering", fieldId: "computing-technology", kind: "course" },
  // Languages
  { id: "english", label: "English", fieldId: "arts-humanities", kind: "subject" },
  { id: "literature", label: "Literature", fieldId: "arts-humanities", kind: "subject" },
  { id: "french", label: "French", fieldId: "arts-humanities", kind: "subject" },
  { id: "arabic", label: "Arabic", fieldId: "arts-humanities", kind: "subject" },
  { id: "spanish", label: "Spanish", fieldId: "arts-humanities", kind: "subject" },
  { id: "german", label: "German", fieldId: "arts-humanities", kind: "subject" },
  { id: "nigerian-languages", label: "Nigerian Languages", fieldId: "arts-humanities", kind: "subject" },
  // Business
  { id: "accounting", label: "Accounting", fieldId: "management-sciences", kind: "subject" },
  { id: "economics", label: "Economics", fieldId: "management-sciences", kind: "subject" },
  { id: "finance", label: "Finance", fieldId: "management-sciences", kind: "course" },
  { id: "marketing", label: "Marketing", fieldId: "management-sciences", kind: "course" },
  { id: "management", label: "Management", fieldId: "management-sciences", kind: "course" },
  { id: "entrepreneurship", label: "Entrepreneurship", fieldId: "management-sciences", kind: "course" },
  // Law
  { id: "constitutional-law", label: "Constitutional Law", fieldId: "law", kind: "course" },
  { id: "criminal-law", label: "Criminal Law", fieldId: "law", kind: "course" },
  { id: "contract-law", label: "Contract Law", fieldId: "law", kind: "course" },
  { id: "property-law", label: "Property Law", fieldId: "law", kind: "course" },
  { id: "international-law", label: "International Law", fieldId: "law", kind: "course" },
  // Other / vocational
  { id: "technical-drawing", label: "Technical Drawing", fieldId: "engineering", kind: "subject" },
  { id: "communication-skills", label: "Communication Skills", fieldId: "arts-humanities", kind: "course" },
  { id: "civic-education", label: "Civic Education", fieldId: "social-sciences", kind: "subject" },
  { id: "history", label: "History", fieldId: "arts-humanities", kind: "subject" },
  { id: "government", label: "Government", fieldId: "social-sciences", kind: "subject" },
  { id: "agric-practical", label: "Agricultural Practice", fieldId: "agriculture", kind: "course" },
  { id: "welding-practice", label: "Welding Practice", fieldId: "professional-vocational", kind: "course" },
  { id: "electrical-installation-practice", label: "Electrical Installation Practice", fieldId: "professional-vocational", kind: "course" },
];

export const ENGINEERING_PATHWAY = {
  foundation: ["mathematics", "physics", "chemistry", "technical-drawing", "communication-skills"],
  core: ["engineering-mathematics", "mechanics", "thermodynamics", "materials-science", "programming", "electrical-principles", "engineering-design"],
  specializations: [
    { id: "mechanical-engineering", label: "Mechanical Engineering", courses: ["fluid-mechanics", "machine-design", "heat-transfer", "manufacturing-processes"] },
    { id: "electrical-electronic-engineering", label: "Electrical/Electronic Engineering", courses: ["circuit-theory", "electronics", "electromagnetics", "control-systems", "power-systems"] },
    { id: "civil-engineering", label: "Civil Engineering", courses: ["structural-analysis", "geotechnical-engineering", "hydraulics", "transportation-engineering"] },
    { id: "computer-engineering", label: "Computer Engineering", courses: ["programming", "digital-logic", "computer-architecture", "data-structures", "networks"] },
  ],
} as const;

export function getStage(id: string | undefined | null) { return EDUCATION_STAGES.find((s) => s.id === id); }
export function getField(id: string | undefined | null) { return ACADEMIC_FIELDS.find((f) => f.id === id); }
export function getFaculty(id: string | undefined | null) { return FACULTIES.find((f) => f.id === id); }
export function getFacultiesForField(fieldId: string | undefined | null) { return FACULTIES.filter((f) => !fieldId || f.fieldId === fieldId); }
export function getDepartment(facultyId: string | undefined | null, departmentId: string | undefined | null) { return getFaculty(facultyId)?.departments.find((d) => d.id === departmentId); }
export function getProgramme(facultyId: string | undefined | null, departmentId: string | undefined | null, programmeId: string | undefined | null) { return getDepartment(facultyId, departmentId)?.programmes.find((p) => p.id === programmeId); }
export function getCourse(id: string) { return COURSE_LIBRARY.find((c) => c.id === id); }
export function courseLabel(id: string) { return getCourse(id)?.label ?? id; }
