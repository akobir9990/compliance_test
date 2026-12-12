import { ActionForm } from "@/components/action-form";
import { LimitFields } from "@/components/limit-fields";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { saveGeneral, saveTheme } from "../../actions";

const themes = [
  ["auto", "Avto (qurilma sozlamasi boʻyicha)"],
  ["light", "Yorugʻ"],
  ["dark", "Qorongʻi"],
  ["green", "Yashil"],
];

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <h1>Sozlamalar</h1>
      <section className="panel">
        <h2>Umumiy test</h2>
        <ActionForm action={saveGeneral} submit="Saqlash" className="inline">
          <LimitFields count={settings.general_count} minutes={settings.general_minutes} />
          <label className="check"><input type="checkbox" name="active" defaultChecked={settings.general_enabled} /> Ochiq</label>
        </ActionForm>
      </section>
      <section className="panel">
        <h2>Sayt koʻrinishi</h2>
        <p className="muted">Barcha foydalanuvchilarga va admin panelga taʼsir qiladi.</p>
        <ActionForm action={saveTheme} submit="Saqlash" className="stack">
          <div className="choices">
            {themes.map(([value, label]) => (
              <label key={value} className="check"><input type="radio" name="theme" value={value} defaultChecked={settings.theme === value} /> {label}</label>
            ))}
          </div>
        </ActionForm>
      </section>
    </>
  );
}
