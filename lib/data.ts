import { cache } from "react";
import { query } from "./db";
import type { Doc, Settings } from "./types";

export const getSettings = cache(async (): Promise<Settings> => {
  const [row] = await query<Settings>(
    "select theme, general_enabled, general_count, general_minutes from settings where id = 1",
  );
  if (!row) throw new Error("settings jadvali bo'sh: supabase/schema.sql ni ishga tushiring");
  return row;
});

export function getDocs(): Promise<Doc[]> {
  return query<Doc>(
    `select d.id, d.title, d.type, d.active, d.question_count, d.minutes,
            (select count(*)::int from questions q where q.document_id = d.id and not q.archived) as total
       from documents d order by d.type, d.title`,
  );
}

/** Foydalanuvchiga ko'rinadigan hujjatlar. */
export const getOpenDocs = async () => (await getDocs()).filter((d) => d.active && d.total > 0);
