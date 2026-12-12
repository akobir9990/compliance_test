import type { Metadata } from "next";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Admin panel", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="admin-head">
        <AdminNav />
        <form action={logout}><button className="secondary">Chiqish</button></form>
      </header>
      <main className="wrap">{children}</main>
    </>
  );
}
