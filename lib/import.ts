import { shuffle } from "./shuffle";
import type { DocType } from "./types";

export type ImportQuestion = { text: string; options: string[]; correct: number; explanation: string | null };
export type ImportDoc = { title: string; type: DocType; questions: ImportQuestion[] };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** test_data papkasidagi format: bitta hujjat yoki {"hujjatlar": [...]}. */
export function parseImport(data: unknown): { docs: ImportDoc[]; errors: string[] } {
  const errors: string[] = [];
  const docs: ImportDoc[] = [];
  const list = isObject(data) && Array.isArray(data.hujjatlar) ? data.hujjatlar : Array.isArray(data) ? data : [data];
  const titles = new Set<string>();
  if (!list.length) errors.push("Faylda birorta ham hujjat yoʻq.");

  list.forEach((raw: unknown, d: number) => {
    const place = `${d + 1}-hujjat`;
    if (!isObject(raw)) return void errors.push(`${place}: obyekt boʻlishi kerak.`);
    const title = str(raw.nomi);
    if (!title) errors.push(`${place}: "nomi" yoʻq.`);
    else if (titles.has(title)) errors.push(`${place}: "${title}" faylda ikki marta uchraydi.`);
    titles.add(title);

    // "turi" berilmasa, id boʻyicha aniqlanadi: orq-419 qonun, pf-243 yoki vmq-595 qonunosti hujjati.
    const type = raw.turi ?? (/^orq\b/i.test(str(raw.id)) ? "qonun" : "qonunosti");
    if (type !== "qonun" && type !== "qonunosti")
      errors.push(`${place}: "turi" faqat "qonun" yoki "qonunosti" boʻlishi mumkin.`);
    if (!Array.isArray(raw.savollar) || !raw.savollar.length)
      return void errors.push(`${place}: "savollar" roʻyxati yoʻq yoki boʻsh.`);

    const questions: ImportQuestion[] = [];
    raw.savollar.forEach((q: unknown, n: number) => {
      const at = `${str(raw.id) || place}, ${n + 1}-savol`;
      if (!isObject(q)) return void errors.push(`${at}: obyekt boʻlishi kerak.`);
      const text = str(q.savol);
      const answer = str(q.togri_javob);
      const wrong = Array.isArray(q.xato_javoblar) ? q.xato_javoblar.map(str) : [];
      if (!text) return void errors.push(`${at}: "savol" matni yoʻq.`);
      if (!answer) return void errors.push(`${at}: "togri_javob" yoʻq.`);
      if (!wrong.length || wrong.length > 7 || wrong.some((o) => !o))
        return void errors.push(`${at}: "xato_javoblar" da 1 tadan 7 tagacha boʻsh boʻlmagan matn boʻlishi kerak.`);
      if (new Set([answer, ...wrong]).size !== wrong.length + 1)
        return void errors.push(`${at}: javob variantlari takrorlangan.`);
      // Aralashtirilmasa, toʻgʻri javob doim 0-raqamda turib, brauzerdan bilib olinardi.
      const options = shuffle([answer, ...wrong]);
      questions.push({ text, options, correct: options.indexOf(answer), explanation: str(q.izoh) || null });
    });
    docs.push({ title, type: type as DocType, questions });
  });
  return { docs, errors };
}
