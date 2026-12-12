import type { NextConfig } from "next";

const config: NextConfig = {
  // Yuqori papkadagi boshqa loyihalar bilan adashmasligi uchun.
  turbopack: { root: __dirname },
};

export default config;
