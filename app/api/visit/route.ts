import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import { isUuid } from "@/lib/types";

/** Anonim tashrif: shaxsiy maʼlumot yoʻq, faqat brauzerga berilgan tasodifiy raqam. */
export async function POST() {
  const jar = await cookies();
  let id = jar.get("visitor")?.value;
  if (!isUuid(id)) {
    id = randomUUID();
    jar.set("visitor", id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 365 * 86400,
    });
  }
  await query(
    "insert into visits (visitor_id, day) values ($1, (now() at time zone 'Asia/Tashkent')::date) on conflict do nothing",
    [id],
  );
  return new Response(null, { status: 204 });
}
