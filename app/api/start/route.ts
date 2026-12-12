import { getOpenDocs, getSettings } from "@/lib/data";
import { query } from "@/lib/db";
import { shuffle } from "@/lib/shuffle";
import { GENERAL, isUuid, type StartedTest } from "@/lib/types";

type Row = { id: string; text: string; document?: string; options: string[] };

const unavailable = () => Response.json({ error: "Bu test hozir mavjud emas." }, { status: 404 });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = body?.id;
  let rows: Row[];
  let minutes: number | null;

  if (id === GENERAL) {
    const settings = await getSettings();
    if (!settings.general_enabled) return unavailable();
    minutes = settings.general_minutes;
    // Har hujjatdan navbatma-navbat olinadi: savoli koʻp hujjat testni egallab olmaydi.
    rows = await query<Row>(
      `select id, text, options, document from (
         select q.id, q.text, q.options, d.title as document,
                row_number() over (partition by q.document_id order by random()) as turn
           from questions q join documents d on d.id = q.document_id
          where d.active and not q.archived
       ) s order by turn, random() limit $1`,
      [settings.general_count],
    );
  } else {
    if (!isUuid(id)) return unavailable();
    const doc = (await getOpenDocs()).find((d) => d.id === id);
    if (!doc) return unavailable();
    minutes = doc.minutes;
    rows = await query<Row>(
      "select id, text, options from questions where document_id = $1 and not archived order by random() limit $2",
      [id, doc.question_count],
    );
  }
  if (!rows.length) return unavailable();

  const [attempt] = await query<{ id: string }>(
    "insert into attempts (document_id, question_ids) values ($1, $2::uuid[]) returning id",
    [id === GENERAL ? null : id, rows.map((r) => r.id)],
  );
  const test: StartedTest = {
    attemptId: attempt.id,
    minutes,
    questions: shuffle(rows).map((r) => ({
      id: r.id,
      text: r.text,
      document: r.document,
      options: shuffle(r.options.map((text, i) => ({ i, text }))),
    })),
  };
  return Response.json(test);
}
