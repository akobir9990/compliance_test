import { notFound } from "next/navigation";
import { TestRunner } from "@/components/test-runner";
import { Visit } from "@/components/visit";
import { getOpenDocs, getSettings } from "@/lib/data";
import { GENERAL, splitTitle } from "@/lib/types";

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [settings, docs] = await Promise.all([getSettings(), getOpenDocs()]);
  let test: { title: string; details?: string | null; count: number; minutes: number | null };
  if (id === GENERAL) {
    const total = docs.reduce((sum, d) => sum + d.total, 0);
    if (!settings.general_enabled || !total) notFound();
    test = { title: "Umumiy test", count: Math.min(settings.general_count, total), minutes: settings.general_minutes };
  } else {
    const doc = docs.find((d) => d.id === id);
    if (!doc) notFound();
    const { name, details } = splitTitle(doc.title);
    test = { title: name, details, count: Math.min(doc.question_count, doc.total), minutes: doc.minutes };
  }
  return (
    <main className="wrap narrow">
      <Visit />
      <TestRunner id={id} {...test} />
    </main>
  );
}
