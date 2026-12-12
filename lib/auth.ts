import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "admin_session";
const HOURS = 12;

function config() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.SESSION_SECRET ?? "";
  if (password.length < 10 || secret.length < 32)
    throw new Error("ADMIN_PASSWORD (kamida 10 belgi) va SESSION_SECRET (kamida 32 belgi) sozlanishi kerak");
  return { password, secret };
}

const sha = (v: string) => createHash("sha256").update(v).digest();

/** Kalit parolga ham bog'liq: parol almashsa, eski sessiyalar bekor bo'ladi. */
function sign(value: string) {
  const { password, secret } = config();
  return createHmac("sha256", sha(`${secret}:${password}`)).update(value).digest("hex");
}

export const hashIp = (ip: string) => createHmac("sha256", config().secret).update(ip).digest("hex");
export const checkPassword = (input: string) => timingSafeEqual(sha(input), sha(config().password));

export async function createSession() {
  const expires = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return timingSafeEqual(sha(signature), sha(sign(expires)));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
