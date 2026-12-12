"use client";
import { useEffect, useRef, useState } from "react";
import { THEME_KEY, THEMES, type Theme } from "@/lib/themes";

const labels: Record<Theme, string> = { light: "Kunduzgi", grey: "Kulrang", green: "Yashil", dark: "Tungi" };
const icons: Record<Theme, React.ReactNode> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  grey: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
    </>
  ),
  green: <path d="M5 19c0-9 5-14 15-14 0 10-5 15-12 13M5 21c1-5 4-8.5 8.5-10.5" />,
  dark: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />,
};

function Icon({ theme }: { theme: Theme }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[theme]}
    </svg>
  );
}

export function ThemePicker() {
  const [current, setCurrent] = useState<Theme | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const theme = document.documentElement.dataset.theme;
    const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setCurrent(theme === "auto" ? system : (theme as Theme));
  }, []);

  // Tashqariga bosilsa yoki Esc bosilsa yopiladi.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(theme: Theme) {
    document.documentElement.dataset.theme = theme;
    setCurrent(theme);
    setOpen(false);
    toggle.current?.focus();
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }

  return (
    <div className="themes" ref={root}>
      <button
        ref={toggle}
        type="button"
        className="themes-toggle"
        title="Rang rejimi"
        aria-label={current ? `Rang rejimi: ${labels[current]}` : "Rang rejimi"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {current && <Icon theme={current} />}
      </button>
      {open && (
        <div className="themes-menu" role="group" aria-label="Rang rejimi">
          {THEMES.map((theme) => (
            <button key={theme} type="button" aria-pressed={current === theme} onClick={() => choose(theme)}>
              <Icon theme={theme} />
              <span>{labels[theme]}</span>
              {current === theme && (
                <svg className="tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
