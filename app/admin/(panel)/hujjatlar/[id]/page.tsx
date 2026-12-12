import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteDoc } from "@/components/delete-doc";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { isUuid } from "@/lib/types";

type Row = { id: string; text: string; options: string[]; correct: number; explanation: string | null };

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [doc] = await query<{ title: string }>("select title from documents where id = $1", [id]);
  if (!doc) notFound();
  const questions = await query<Row>(
    "select id, text, options, correct, explanation from questions where document_id = $1 and not archived order by position, id",
    [id],
  );
  return (
    <>
      <Link href="/admin/hujjatlar" className="back">Hujjatlar</Link>
      <h1>{doc.title}</h1>
      <p className="muted">{questions.length} ta savol. Tuzatish uchun faylni oʻzgartirib, qayta yuklang.</p>
      <ol className="answers">
        {questions.map((q) => (
          <li key={q.id} className="answer">
            <p className="question-text">{q.text}</p>
            <ul>
              {q.options.map((o, i) => (
                <li key={i} className={i === q.correct ? "right" : undefined}>{o}{i === q.correct && <strong> (toʻgʻri javob)</strong>}</li>
              ))}
            </ul>
            {q.explanation && <p className="muted">{q.explanation}</p>}
          </li>
        ))}
      </ol>
      <DeleteDoc id={id} />
    </>
  );
}
