import type { Metadata } from "next";
import { Golos_Text } from "next/font/google";
import { getSettings } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Qonunchilik testlari", template: "%s | Qonunchilik testlari" },
  description: "Qonun va qonunosti hujjatlari boʻyicha testlar",
};

const font = Golos_Text({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme } = getSettings();
  return (
    <html lang="uz" data-theme={theme} className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
