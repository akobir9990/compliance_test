"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, createSession, endSession, hashIp, requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { isUuid } from "@/lib/types";

export type FormState = { ok?: string; error?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const ip = hashIp(forwarded?.split(",")[0].trim() || "local");
  await query("delete from login_failures where at < now() - interval '15 minutes'");
  const [{ n }] = await query<{ n: number }>("select count(*)::int as n from login_failures where ip_hash = $1", [ip]);
  if (n >= 10) return { error: "Urinishlar koʻp boʻldi. 15 daqiqadan keyin qayta kiring." };
  if (!checkPassword(String(form.get("password") ?? ""))) {
    await query("insert into login_failures (ip_hash) values ($1)", [ip]);
    return { error: "Parol notoʻgʻri." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function readInt(value: FormDataEntryValue | null, max: number): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : null;
}

/** Savol soni va vaqt: umumiy test uchun ham, hujjatlar uchun ham bir xil qoida. */
function readLimits(form: FormData): { count: number; minutes: number | null } | { error: string } {
  const count = readInt(form.get("count"), 200);
  if (!count) return { error: "Savollar soni 1 dan 200 gacha boʻlishi kerak." };
  if (form.get("timed") !== "on") return { count, minutes: null };
  const minutes = readInt(form.get("minutes"), 600);
  return minutes ? { count, minutes } : { error: "Vaqt 1 dan 600 daqiqagacha boʻlishi kerak." };
}

export async function saveTheme(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const theme = String(form.get("theme"));
  if (!["auto", "light", "dark", "green"].includes(theme)) return { error: "Rejim tanlanmagan." };
  await query("update settings set theme = $1 where id = 1", [theme]);
  revalidatePath("/", "layout");
  return { ok: "Saqlandi" };
}

export async function saveGeneral(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const limits = readLimits(form);
  if ("error" in limits) return limits;
  await query("update settings set general_enabled = $1, general_count = $2, general_minutes = $3 where id = 1", [
    form.get("active") === "on",
    limits.count,
    limits.minutes,
  ]);
  revalidatePath("/", "layout");
  return { ok: "Saqlandi" };
}

export async function saveDoc(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = form.get("id");
  const limits = readLimits(form);
  if ("error" in limits) return limits;
  if (!isUuid(id)) return { error: "Hujjat topilmadi." };
  await query("update documents set active = $2, question_count = $3, minutes = $4 where id = $1", [
    id,
    form.get("active") === "on",
    limits.count,
    limits.minutes,
  ]);
  revalidatePath("/", "layout");
  return { ok: "Saqlandi" };
}

export async function saveAllDocs(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const limits = readLimits(form);
  if ("error" in limits) return limits;
  await query("update documents set question_count = $1, minutes = $2", [limits.count, limits.minutes]);
  revalidatePath("/", "layout");
  return { ok: "Barcha hujjatlarga qoʻllandi" };
}

export async function deleteDoc(form: FormData) {
  await requireAdmin();
  const id = form.get("id");
  if (isUuid(id)) await query("delete from documents where id = $1", [id]);
  revalidatePath("/", "layout");
  redirect("/admin/hujjatlar");
}
