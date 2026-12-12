import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { isAdmin } from "@/lib/auth";
import { login } from "../actions";

export const metadata: Metadata = { title: "Admin panel", robots: { index: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="wrap login">
      <h1>Admin panel</h1>
      <ActionForm action={login} submit="Kirish" className="stack">
        <label className="field">Parol<input type="password" name="password" autoComplete="current-password" required autoFocus /></label>
      </ActionForm>
    </main>
  );
}
