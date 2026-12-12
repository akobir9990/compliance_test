export type Theme = "auto" | "light" | "dark" | "green";
export type DocType = "qonun" | "qonunosti";

export type Settings = {
  theme: Theme;
  general_enabled: boolean;
  general_count: number;
  general_minutes: number | null;
};

export type Doc = {
  id: string;
  title: string;
  type: DocType;
  active: boolean;
  question_count: number;
  minutes: number | null;
  total: number;
};

/** Brauzerga yuboriladigan savol: to'g'ri javobsiz. `options[].i` asl tartib raqami. */
/** `document` faqat umumiy testda: "Qonun qachon qabul qilingan?" kabi savollar bir necha hujjatda bor. */
export type TestQuestion = { id: string; text: string; document?: string; options: { i: number; text: string }[] };
export type StartedTest = { attemptId: string; minutes: number | null; questions: TestQuestion[] };
export type ReviewItem = { id: string; correct: number; explanation: string | null; document: string };

export const GENERAL = "umumiy";
export const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

/** "Hujjat nomi (sana, raqam)" koʻrinishidagi nomni sarlavha va ostidagi izohga ajratadi. */
export function splitTitle(full: string): { name: string; details: string | null } {
  const match = /^(.*\S)\s*\(([^()]+)\)$/s.exec(full);
  if (!match) return { name: full, details: null };
  return { name: match[1], details: match[2] };
}
