import { notFound } from "next/navigation";
import { TestRunner } from "@/components/test-runner";
import { getDocs, getSettings } from "@/lib/content";
import { GENERAL } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = () => [GENERAL, ...getDocs().map((d) => d.id)].map((id) => ({ id }));

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const docs = getDocs();
  const doc = docs.find((d) => d.id === id);
  if (!doc && id !== GENERAL) notFound();
  return (
    <main className="wrap narrow">
      <TestRunner
        id={id}
        title={doc ? doc.name : "Umumiy test"}
        details={doc?.details}
        limits={doc ? doc.limits : getSettings().general}
        questions={doc ? doc.questions : docs.flatMap((d) => d.questions)}
      />
    </main>
  );
}
