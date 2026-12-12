import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

type Visitors = { today: number; week: number; month: number; total: number };
type Usage = { id: string | null; title: string; started: number; finished: number };

export default async function StatsPage() {
  await requireAdmin();
  const [[visitors], usage] = await Promise.all([
    query<Visitors>(
      `with t as (select (now() at time zone 'Asia/Tashkent')::date as d)
       select count(distinct visitor_id) filter (where day = t.d)::int as today,
              count(distinct visitor_id) filter (where day > t.d - 7)::int as week,
              count(distinct visitor_id) filter (where day > t.d - 30)::int as month,
              count(distinct visitor_id)::int as total
         from t left join visits on true`,
    ),
    query<Usage>(
      `select d.id, d.title, count(a.id)::int as started, count(a.finished_at)::int as finished
         from documents d left join attempts a on a.document_id = d.id group by d.id
       union all
       select null, 'Umumiy test', count(*)::int, count(finished_at)::int from attempts where document_id is null
       order by started desc, title`,
    ),
  ]);
  const max = Math.max(1, ...usage.map((u) => u.started));
  return (
    <>
      <h1>Statistika</h1>
      <h2>Platformaga kirgan foydalanuvchilar</h2>
      <dl className="tiles">
        <div><dt>Bugun</dt><dd>{visitors.today}</dd></div>
        <div><dt>7 kun</dt><dd>{visitors.week}</dd></div>
        <div><dt>30 kun</dt><dd>{visitors.month}</dd></div>
        <div><dt>Jami</dt><dd>{visitors.total}</dd></div>
      </dl>
      <p className="muted">Kirish anonim boʻlgani uchun brauzerlar sanaladi: bir kishi telefon va kompyuterdan kirsa, ikki marta hisoblanadi.</p>
      <h2>Eng koʻp ishlangan testlar</h2>
      <div className="scroll">
        <table className="usage">
          <thead><tr><th>Hujjat</th><th className="num">Boshlangan</th><th className="num">Yakunlangan</th></tr></thead>
          <tbody>
            {usage.map((u) => (
              <tr key={u.id ?? "umumiy"}>
                <td>
                  {u.title}
                  <span className="meter" aria-hidden><span style={{ width: `${(u.started / max) * 100}%` }} /></span>
                </td>
                <td className="num">{u.started}</td>
                <td className="num">{u.finished}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
