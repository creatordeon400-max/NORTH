import type { CSSProperties } from "react";

type SubjectTone = {
  accent: string;
  soft: string;
};

const TONES: Record<string, SubjectTone> = {
  "north-red": { accent: "#c81e2a", soft: "#fdecee" },
  "subject-mathematics": { accent: "#8b2f2a", soft: "#f8ecea" },
  "subject-biology": { accent: "#a03a4a", soft: "#faeeef" },
  "subject-chemistry": { accent: "#b45309", soft: "#fbf3e6" },
};

const DEFAULT_TONE: SubjectTone = { accent: "#c81e2a", soft: "#fdecee" };

export function subjectTone(colorToken: string): SubjectTone {
  return TONES[colorToken] ?? DEFAULT_TONE;
}

export function subjectToneStyle(colorToken: string): CSSProperties {
  const tone = subjectTone(colorToken);
  return {
    ["--subject-accent" as string]: tone.accent,
    ["--subject-soft" as string]: tone.soft,
  };
}
