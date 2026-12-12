"use client";

/** Skript faqat serverdan kelgan HTML'da ishlaydi: sahifa chizilishidan oldin rejimni qoʻyib, miltillashning oldini oladi. */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
