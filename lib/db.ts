import { Pool } from "pg";

export type Queryable = {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
};
type Db = Queryable & { transaction<R>(fn: (tx: Queryable) => Promise<R>): Promise<R> };

function connectPostgres(url: string): Db {
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  const pool = new Pool({
    connectionString: url,
    max: 3,
    // Supabase o'z CA'sidan foydalanadi: trafik shifrlanadi, sertifikat zanjiri tekshirilmaydi.
    ssl: local ? undefined : { rejectUnauthorized: false },
  });
  // Bo'sh turgan ulanish uzilsa, jarayon qulamasin.
  pool.on("error", (e) => console.error("Postgres:", e.message));
  return {
    query: (text, params) => pool.query(text, params) as never,
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query("begin");
        const result = await fn(client as unknown as Queryable);
        await client.query("commit");
        return result;
      } catch (e) {
        await client.query("rollback").catch(() => {});
        throw e;
      } finally {
        client.release();
      }
    },
  };
}

/** Lokal ishlab chiqish uchun: .data papkasida saqlanadigan ichki Postgres. */
async function connectLocal(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdir, readFile } = await import("node:fs/promises");
  await mkdir(".data", { recursive: true });
  const pg = await PGlite.create(".data/pglite");
  await pg.exec(await readFile("supabase/schema.sql", "utf8"));
  return {
    query: (text, params) => pg.query(text, params) as never,
    transaction: (fn) => pg.transaction((tx) => fn(tx as unknown as Queryable)) as never,
  };
}

const store = globalThis as unknown as { __db?: Promise<Db> };

export function db(): Promise<Db> {
  if (!store.__db) {
    const url = process.env.DATABASE_URL;
    if (!url && process.env.VERCEL) throw new Error("DATABASE_URL sozlanmagan");
    const connecting = url ? Promise.resolve(connectPostgres(url)) : connectLocal();
    connecting.catch(() => (store.__db = undefined));
    store.__db = connecting;
  }
  return store.__db;
}

export async function query<T>(text: string, params?: unknown[]): Promise<T[]> {
  return (await (await db()).query<T>(text, params)).rows;
}
