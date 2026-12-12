import type { Metadata } from "next";
import { Golos_Text } from "next/font/google";
import { InlineScript } from "@/components/inline-script";
import { ThemePicker } from "@/components/theme-picker";
import { getSettings } from "@/lib/content";
import { THEME_KEY, THEMES } from "@/lib/themes";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Qonunchilik testlari", template: "%s | Qonunchilik testlari" },
  description: "Qonun va qonunosti hujjatlari boʻyicha testlar",
};

const font = Golos_Text({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font" });

// Foydalanuvchi tanlagan rejim sozlamalar.json dagidan ustun turadi.
const applySaved = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(${JSON.stringify(THEMES)}.includes(t))document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme } = getSettings();
  return (
    <html lang="uz" data-theme={theme} className={font.variable} suppressHydrationWarning>
      <head>
        <InlineScript html={applySaved} />
      </head>
      <body>
        <header className="top">
          <ThemePicker />
        </header>
        {children}
      </body>
    </html>
  );
}
