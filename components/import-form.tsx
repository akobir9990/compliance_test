"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ImportForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState<{ title: string; added: number }[]>([]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get("file") as File;
    const text = file?.size ? await file.text() : String(form.get("text")).trim();
    setErrors([]);
    setDone([]);
    if (!text) return setErrors(["JSON fayl tanlang yoki matnini joylang."]);
    // Vercel soʻrov hajmini 4,5 MB bilan cheklaydi.
    if (new Blob([text]).size > 4_000_000) return setErrors(["Fayl 4 MB dan katta. Uni boʻlib yuklang."]);
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch (error) {
      return setErrors([`JSON notoʻgʻri yozilgan: ${(error as Error).message}`]);
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: form.get("mode"), data }),
      });
      const body = await response.json();
      if (body.errors) setErrors(body.errors);
      else {
        setDone(body.result);
        router.refresh();
      }
    } catch {
      setErrors(["Yuklab boʻlmadi. Qayta urinib koʻring."]);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="stack">
      <label className="field">JSON fayl<input type="file" name="file" accept=".json,application/json" /></label>
      <label className="field">yoki JSON matni<textarea name="text" rows={4} spellCheck={false} /></label>
      <fieldset className="choices">
        <legend>Hujjat avval yuklangan boʻlsa</legend>
        <label className="check"><input type="radio" name="mode" value="replace" defaultChecked /> Savollarini almashtirish</label>
        <label className="check"><input type="radio" name="mode" value="append" /> Yangi savollarni qoʻshish</label>
      </fieldset>
      <div className="row">
        <button disabled={busy}>{busy ? "Yuklanmoqda..." : "Yuklash"}</button>
        <a href="/namuna.json" download>Namuna fayl</a>
      </div>
      {errors.length > 0 && (
        <div role="alert" className="error">
          <p>Hech narsa yuklanmadi. Xatolar: {errors.length} ta</p>
          <ul>{errors.slice(0, 20).map((e, i) => <li key={i}>{e}</li>)}</ul>
          {errors.length > 20 && <p>va yana {errors.length - 20} ta.</p>}
        </div>
      )}
      {done.length > 0 && (
        <ul role="status" className="ok">{done.map((d) => <li key={d.title}>{d.title}: {d.added} ta savol qoʻshildi</li>)}</ul>
      )}
    </form>
  );
}
