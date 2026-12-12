export const THEMES = ["light", "grey", "green", "dark"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_KEY = "rang-rejimi";
