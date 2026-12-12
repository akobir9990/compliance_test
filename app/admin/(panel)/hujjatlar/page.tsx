import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { ImportForm } from "@/components/import-form";
import { LimitFields } from "@/components/limit-fields";
import { requireAdmin } from "@/lib/auth";
import { getDocs } from "@/lib/data";
import { saveAllDocs, saveDoc } from "../../actions";

export default async function DocsPage() {
  await requireAdmin();
  const docs = await getDocs();
  return (
    <>
      <h1>Hujjatlar va savollar</h1>
      <section className="panel">
        <h2>Savollarni yuklash</h2>
        <ImportForm />
      </section>
      {docs.length > 0 && (
        <>
          <h2>Har bir hujjat boʻyicha test</h2>
          <ul className="admin-docs">
            {docs.map((d) => (
              <li key={d.id}>
                <div>
                  <strong>{d.title}</strong>
                  <p className="muted">
                    {d.type === "qonun" ? "Qonun" : "Qonunosti hujjati"}, bazada <Link href={`/admin/hujjatlar/${d.id}`}>{d.total} ta savol</Link>
                  </p>
                </div>
                {/* key: "hammasiga qoʻllash"dan keyin maydonlar yangi qiymatni koʻrsatadi */}
                <ActionForm key={`${d.question_count}-${d.minutes}`} action={saveDoc} submit="Saqlash" className="inline">
                  <input type="hidden" name="id" value={d.id} />
                  <LimitFields count={d.question_count} minutes={d.minutes} />
                  <label className="check"><input type="checkbox" name="active" defaultChecked={d.active} /> Ochiq</label>
                </ActionForm>
              </li>
            ))}
          </ul>
          <section className="panel">
            <h2>Barcha hujjatlarga bir xil qoʻllash</h2>
            <ActionForm action={saveAllDocs} submit="Hammasiga qoʻllash" className="inline">
              <LimitFields count={20} minutes={null} />
            </ActionForm>
          </section>
        </>
      )}
    </>
  );
}
