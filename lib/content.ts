import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { THEMES } from "./themes";
import { GENERAL, type Doc, type Limits, type Question } from "./types";

// Fayllar build paytida oʻqiladi. Xato boʻlsa build toʻxtaydi va saytda oldingi versiya qoladi.

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const fail = (message: string): never => {
  throw new Error(message);
};

function readJson(...path: string[]): Json {
  const name = path.join("/");
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(join(/* turbopackIgnore: true */ process.cwd(), ...path), "utf8").replace(/^﻿/, ""));
  } catch (e) {
    return fail(`${name}: ${(e as Error).message}`);
  }
  return isObject(data) ? data : fail(`${name}: JSON obyekt boʻlishi kerak`);
}

function readLimits(value: unknown, at: string): Limits {
  if (!isObject(value)) return fail(`sozlamalar.json: "${at}" yoʻq yoki notoʻgʻri`);
  const { daqiqa: minutes } = value;
  // "hammasi" — hujjatdagi barcha savollar (keyin har joyda Math.min bilan cheklanadi)
  const count = value.savol_soni === "hammasi" ? Number.MAX_SAFE_INTEGER : value.savol_soni;
  if (!Number.isInteger(count) || (count as number) < 1)
    return fail(`sozlamalar.json: "${at}" da "savol_soni" musbat butun son yoki "hammasi" boʻlishi kerak`);
  if (minutes !== null && (!Number.isInteger(minutes) || (minutes as number) < 1))
    return fail(`sozlamalar.json: "${at}" da "daqiqa" musbat butun son yoki null (vaqtsiz) boʻlishi kerak`);
  return { count: count as number, minutes: minutes as number | null };
}

export function getSettings() {
  const raw = readJson("sozlamalar.json");
  const theme = str(raw.rang_rejimi);
  if (!["auto", ...THEMES].includes(theme))
    fail('sozlamalar.json: "rang_rejimi" auto, light, grey, green yoki dark boʻlishi kerak');
  const docs = isObject(raw.hujjatlar) ? raw.hujjatlar : {};
  return {
    theme,
    general: readLimits(raw.umumiy_test, "umumiy_test"),
    forDoc: (id: string) =>
      docs[id] === undefined ? readLimits(raw.boshqa_hujjatlar, "boshqa_hujjatlar") : readLimits(docs[id], id),
  };
}

function readQuestion(q: unknown, at: string, id: string, document: string): Question {
  if (!isObject(q)) return fail(`${at}: obyekt boʻlishi kerak`);
  const text = str(q.savol) || fail(`${at}: "savol" yoʻq`);
  const answer = str(q.togri_javob) || fail(`${at}: "togri_javob" yoʻq`);
  const wrong = Array.isArray(q.xato_javoblar) ? q.xato_javoblar.map(str) : [];
  if (!wrong.length || wrong.some((o) => !o)) fail(`${at}: "xato_javoblar" yoʻq yoki ichida boʻsh javob bor`);
  if (new Set([answer, ...wrong]).size !== wrong.length + 1) fail(`${at}: javob variantlari takrorlangan`);
  return { id, text, answer, wrong, note: str(q.izoh) || null, document };
}

export function getDocs(): Doc[] {
  const settings = getSettings();
  const ids = new Set<string>([GENERAL]);
  // 00_ bilan boshlangan fayl qolganlarining yigʻindisi, ikki marta oʻqilmasligi uchun tashlab ketiladi.
  const files = readdirSync(join(/* turbopackIgnore: true */ process.cwd(), "test_data")).filter((f) => f.endsWith(".json") && !f.startsWith("00_"));
  const docs = files.sort().map((file): Doc => {
    const raw = readJson("test_data", file);
    const id = str(raw.id).toLowerCase();
    if (!/^[a-z0-9-]+$/.test(id)) fail(`${file}: "id" lotin harfi, raqam va chiziqchadan iborat boʻlishi kerak`);
    if (ids.has(id)) fail(`${file}: "${id}" id boshqa faylda ham bor`);
    ids.add(id);
    const title = str(raw.nomi) || fail(`${file}: "nomi" yoʻq`);
    const type = raw.turi ?? (id.startsWith("orq-") ? "qonun" : "qonunosti");
    if (type !== "qonun" && type !== "qonunosti") return fail(`${file}: "turi" qonun yoki qonunosti boʻlishi kerak`);
    if (!Array.isArray(raw.savollar) || !raw.savollar.length) return fail(`${file}: "savollar" yoʻq yoki boʻsh`);
    const split = /^(.*\S)\s*\(([^()]+)\)$/s.exec(title);
    return {
      id,
      name: split ? split[1] : title,
      details: split ? split[2] : null,
      type,
      limits: settings.forDoc(id),
      questions: raw.savollar.map((q, n) => readQuestion(q, `${file}, ${n + 1}-savol`, `${id}:${n}`, title)),
    };
  });
  return docs.length ? docs : fail("test_data papkasida savol fayllari yoʻq");
}
