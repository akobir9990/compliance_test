export type Limits = { count: number; minutes: number | null };
export type Question = {
  id: string;
  text: string;
  answer: string;
  wrong: string[];
  note: string | null;
  /** Hujjatning toʻliq nomi: umumiy testda qaysi hujjat haqida ekanini koʻrsatish uchun. */
  document: string;
};
export type Doc = {
  id: string;
  /** Qavsdan oldingi nom. */
  name: string;
  /** Nom oxiridagi qavs ichi: sana va raqam. */
  details: string | null;
  type: "qonun" | "qonunosti";
  limits: Limits;
  questions: Question[];
};

export const GENERAL = "umumiy";
