import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseImport } from "@/lib/import";

export async function POST(request: Request) {
  if (!(await isAdmin())) return Response.json({ errors: ["Sessiya tugagan, qaytadan kiring."] }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || (body.mode !== "replace" && body.mode !== "append"))
    return Response.json({ errors: ["Notoʻgʻri soʻrov."] }, { status: 400 });

  const { docs, errors } = parseImport(body.data);
  if (errors.length) return Response.json({ errors }, { status: 422 });

  // Hammasi bitta tranzaksiyada: xato boʻlsa, baza oʻzgarmaydi.
  const result = await (await db()).transaction(async (tx) => {
    const summary: { title: string; added: number }[] = [];
    for (const doc of docs) {
      const { rows } = await tx.query<{ id: string }>(
        `insert into documents (title, type) values ($1, $2)
         on conflict (title) do update set type = excluded.type returning id`,
        [doc.title, doc.type],
      );
      const id = rows[0].id;
      if (body.mode === "replace")
        await tx.query("update questions set archived = true where document_id = $1 and not archived", [id]);
      // "append" rejimida ayni matnli savol ikkinchi marta qoʻshilmaydi.
      const inserted = await tx.query(
        `insert into questions (document_id, text, options, correct, explanation, position)
         select $1::uuid, q->>'text', q->'options', (q->>'correct')::int, q->>'explanation', n::int
           from jsonb_array_elements($2::jsonb) with ordinality as t(q, n)
          where not exists (
            select 1 from questions e where e.document_id = $1::uuid and not e.archived and e.text = q->>'text')
         returning id`,
        [id, JSON.stringify(doc.questions)],
      );
      summary.push({ title: doc.title, added: inserted.rows.length });
    }
    return summary;
  });
  return Response.json({ result });
}
