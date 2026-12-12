import { query } from "@/lib/db";
import { isUuid, type ReviewItem } from "@/lib/types";

/** Toʻgʻri javoblar faqat shu yerda, test yakunlangach beriladi. Qayta yuborish xavfsiz. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isUuid(body?.attemptId)) return Response.json({ error: "Notoʻgʻri soʻrov." }, { status: 400 });

  const [attempt] = await query<{ id: string }>(
    "update attempts set finished_at = coalesce(finished_at, now()) where id = $1 returning id",
    [body.attemptId],
  );
  if (!attempt) return Response.json({ error: "Test topilmadi. Uni qaytadan boshlang." }, { status: 404 });

  const review = await query<ReviewItem>(
    `select q.id, q.correct, q.explanation, d.title as document
       from attempts a
       join questions q on q.id = any(a.question_ids)
       join documents d on d.id = q.document_id
      where a.id = $1`,
    [attempt.id],
  );
  return Response.json({ review });
}
