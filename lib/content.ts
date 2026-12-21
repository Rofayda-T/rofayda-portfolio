import raw from "@/content/content.json";

export type Lang = "en" | "ar" | "tr";
export const LANGS: Lang[] = ["en", "ar", "tr"];

export const SECTION_IDS = ["about", "projects", "experience", "skills", "contact", "blog"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface ProjectText { name: string; summary: string; highlights: string[] }
export interface ExperienceText { role: string; org: string; place: string; points: string[] }

export interface Locale {
  langName: string;
  dir: "ltr" | "rtl";
  ui: {
    close: string; viewRepo: string; repoSoon: string; present: string; downloadCv: string;
    skip: string; hint: string; language: string; sections: string; details: string;
    hideDetails: string; open: string; agent: string; episode: string; reward: string; scrollHint: string;
  };
  forest: {
    eyebrow: string; title: string; intro: string; sky: string;
    phases: Record<"night" | "dawn" | "day" | "dusk", string>;
    rootsLabel: string; rootsText: string; viewProject: string;
  };
  contactForm: {
    title: string; intro: string; name: string; email: string; message: string; send: string;
    sending: string; sent: string; error: string; fallback: string;
  };
  co2: { badge: string; detail: string };
  hero: { name: string; role: string; tagline: string };
  nav: Record<SectionId, string>;
  about: { photoAlt: string; paragraphs: string[]; facts: { label: string; value: string }[] };
  projects: { intro: string; items: Record<string, ProjectText> };
  experience: { intro: string; items: Record<string, ExperienceText> };
  skills: { intro: string; groups: Record<string, string>; spokenTitle: string; spoken: string[] };
  contact: { body: string; email: string; linkedin: string; github: string; medium: string };
  blog: { body: string; cta: string };
}

export interface Content {
  links: { email: string; linkedin: string; github: string; medium: string; cv: string; photo: string };
  projects: { id: string; date: string; tech: string[]; repo: string }[];
  experience: { id: string; start: string; end: string | null }[];
  skills: { id: string; items: string[] }[];
  locales: Record<Lang, Locale>;
}

export const content = raw as unknown as Content;

/** "2025-12" -> "Dec 2025" / "Ara 2025" / "ديسمبر 2025" (Latin digits everywhere). */
export function formatMonth(ym: string, lang: Lang): string {
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
}
