import Link from "next/link";
import { Visit } from "@/components/visit";
import { getOpenDocs, getSettings } from "@/lib/data";
import { GENERAL, splitTitle, type Doc } from "@/lib/types";

const meta = (count: number, minutes: number | null) => `${count} ta savol${minutes ? `, ${minutes} daqiqa` : ""}`;

function Group({ title, docs }: { title: string; docs: Doc[] }) {
  if (!docs.length) return null;
  return (
    <section>
      <h2>{title}</h2>
      <ul className="docs">
        {docs.map((d) => {
          const { name, details } = splitTitle(d.title);
          return (
            <li key={d.id}>
              <Link href={`/test/${d.id}`} className="doc">
                <span>
                  <span className="doc-title">{name}</span>
                  {details && <span className="doc-details">{details}</span>}
                </span>
                <span className="doc-meta">{meta(Math.min(d.question_count, d.total), d.minutes)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function Home() {
  const [settings, docs] = await Promise.all([getSettings(), getOpenDocs()]);
  const total = docs.reduce((sum, d) => sum + d.total, 0);
  return (
    <main className="wrap">
      <Visit />
      <h1>Qonunchilik testlari</h1>
      {!docs.length && <p className="muted">Hozircha testlar yoʻq. Savollar qoʻshilgach, shu yerda paydo boʻladi.</p>}
      {settings.general_enabled && docs.length > 0 && (
        <Link href={`/test/${GENERAL}`} className="general">
          <span>
            <strong>Umumiy test</strong>
            <span>Barcha hujjatlar boʻyicha aralash savollar</span>
          </span>
          <span>{meta(Math.min(settings.general_count, total), settings.general_minutes)}</span>
        </Link>
      )}
      <Group title="Qonunlar" docs={docs.filter((d) => d.type === "qonun")} />
      <Group title="Qonunosti hujjatlari" docs={docs.filter((d) => d.type === "qonunosti")} />
    </main>
  );
}
