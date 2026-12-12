"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/admin", "Statistika"], ["/admin/hujjatlar", "Hujjatlar va savollar"], ["/admin/sozlamalar", "Sozlamalar"]];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={(href === "/admin" ? path === href : path.startsWith(href)) ? "page" : undefined}>{label}</Link>
      ))}
      <a href="/" target="_blank">Saytni ochish</a>
    </nav>
  );
}
