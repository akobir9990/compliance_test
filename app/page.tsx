import Link from "next/link";
import { getDocs, getSettings } from "@/lib/content";
import { GENERAL, type Doc, type Limits } from "@/lib/types";

const meta = ({ count, minutes }: Limits, total: number) =>
  `${Math.min(count, total)} ta savol${minutes ? `, ${minutes} daqiqa` : ""}`;

function Group({ title, docs }: { title: string; docs: Doc[] }) {
  if (!docs.length) return null;
  return (
    <section>
      <h2>{title}</h2>
      <ul className="docs">
        {docs.map((d) => (
          <li key={d.id}>
            <Link href={`/test/${d.id}`} className="doc">
              <span>
                <span className="doc-title">{d.name}</span>
                {d.details && <span className="doc-details">{d.details}</span>}
              </span>
              <span className="doc-meta">{meta(d.limits, d.questions.length)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  const docs = getDocs();
  const total = docs.reduce((sum, d) => sum + d.questions.length, 0);
  return (
    <main className="wrap">
      <h1>Qonunchilik testlari</h1>
      <Link href={`/test/${GENERAL}`} className="general">
        <span>
          <strong>Umumiy test</strong>
          <span>Barcha hujjatlar boʻyicha aralash savollar</span>
        </span>
        <span>{meta(getSettings().general, total)}</span>
      </Link>
      <Group title="Qonunlar" docs={docs.filter((d) => d.type === "qonun")} />
      <Group title="Qonunosti hujjatlari" docs={docs.filter((d) => d.type === "qonunosti")} />
    </main>
  );
}
