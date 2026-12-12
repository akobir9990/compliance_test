import type { Question } from "./types";

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Savollar hujjatlardan navbatma-navbat olinadi: savoli koʻp hujjat umumiy testni egallab olmaydi. */
export function pickQuestions(questions: Question[], count: number): Question[] {
  const byDoc = new Map<string, Question[]>();
  for (const q of shuffle(questions)) byDoc.set(q.document, [...(byDoc.get(q.document) ?? []), q]);
  const groups = shuffle([...byDoc.values()]);
  const picked: Question[] = [];
  for (let turn = 0; picked.length < Math.min(count, questions.length); turn++)
    for (const group of groups) if (group[turn] && picked.length < count) picked.push(group[turn]);
  return shuffle(picked);
}
