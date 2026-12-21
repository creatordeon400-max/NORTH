export const siteConfig = {
  name: "NORTH",
  tagline: "Beyond Learning.",
  description:
    "NORTH is building a global knowledge and intelligence platform for serious learning.",
  learningLoop: ["Explore", "Think", "Test", "Reflect", "Adapt"] as const,
} as const;

export type SiteConfig = typeof siteConfig;
