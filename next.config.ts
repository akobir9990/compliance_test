import type { NextConfig } from "next";

const config: NextConfig = {
  // Yuqori papkadagi boshqa loyihalar bilan adashmasligi uchun.
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  serverExternalPackages: ["@electric-sql/pglite"],
  // PGlite faqat lokal ishda kerak, serverga yuklanmaydi.
  outputFileTracingExcludes: { "/**": ["node_modules/@electric-sql/**"] },
};

export default config;
