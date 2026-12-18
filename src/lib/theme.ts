/**
 * Theme system.
 *
 * Every colour / font / radius in the UI comes from a CSS variable defined here.
 * Tailwind maps those variables to utilities in globals.css (`bg-primary`,
 * `text-muted`, `rounded-card`, `font-heading`, …), so changing the theme
 * re-skins the whole app without touching a component.
 */

export const FONT_OPTIONS = {
  playfair: { label: "Playfair Display", stack: "var(--font-playfair), Georgia, serif" },
  cormorant: { label: "Cormorant Garamond", stack: "var(--font-cormorant), Georgia, serif" },
  lora: { label: "Lora", stack: "var(--font-lora), Georgia, serif" },
  inter: { label: "Inter", stack: "var(--font-inter), system-ui, sans-serif" },
  dmsans: { label: "DM Sans", stack: "var(--font-dmsans), system-ui, sans-serif" },
  montserrat: { label: "Montserrat", stack: "var(--font-montserrat), system-ui, sans-serif" },
} as const;

export type FontKey = keyof typeof FONT_OPTIONS;

export type Theme = {
  primary: string;
  primaryForeground: string;
  accent: string;
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  /** Corner radius in px */
  radius: number;
  headingFont: FontKey;
  bodyFont: FontKey;
};

export const COLOR_FIELDS: { key: keyof Theme; label: string; hint: string }[] = [
  { key: "primary", label: "Primary", hint: "Buttons, links, highlights" },
  { key: "primaryForeground", label: "On primary", hint: "Text on primary buttons" },
  { key: "accent", label: "Accent", hint: "Stars, labels, decorations" },
  { key: "background", label: "Background", hint: "Page background" },
  { key: "surface", label: "Surface", hint: "Cards, panels, inputs" },
  { key: "foreground", label: "Text", hint: "Headings & body text" },
  { key: "muted", label: "Muted text", hint: "Secondary text" },
  { key: "border", label: "Border", hint: "Dividers & outlines" },
];

export const THEME_PRESETS: { name: string; theme: Theme }[] = [
  {
    name: "Olive Grove",
    theme: {
      primary: "#5b6b3a",
      primaryForeground: "#ffffff",
      accent: "#c8a96a",
      background: "#faf8f3",
      surface: "#ffffff",
      foreground: "#2b2a26",
      muted: "#6f6b62",
      border: "#e7e2d6",
      radius: 12,
      headingFont: "playfair",
      bodyFont: "inter",
    },
  },
  {
    name: "Coastal",
    theme: {
      primary: "#1f5f7a",
      primaryForeground: "#ffffff",
      accent: "#e9b872",
      background: "#f5f9fb",
      surface: "#ffffff",
      foreground: "#10242e",
      muted: "#5b6f7a",
      border: "#dbe6ec",
      radius: 16,
      headingFont: "cormorant",
      bodyFont: "dmsans",
    },
  },
  {
    name: "Terracotta",
    theme: {
      primary: "#b5562f",
      primaryForeground: "#ffffff",
      accent: "#556b4e",
      background: "#fbf5ef",
      surface: "#fffaf5",
      foreground: "#2e1d14",
      muted: "#7a6658",
      border: "#eedfd2",
      radius: 6,
      headingFont: "lora",
      bodyFont: "inter",
    },
  },
  {
    name: "Midnight",
    theme: {
      primary: "#d4af6a",
      primaryForeground: "#1a1a1a",
      accent: "#8fa3b8",
      background: "#121417",
      surface: "#1b1e23",
      foreground: "#ece8e1",
      muted: "#a19c94",
      border: "#2c3038",
      radius: 10,
      headingFont: "playfair",
      bodyFont: "montserrat",
    },
  },
  {
    name: "Lavender",
    theme: {
      primary: "#6d5a8f",
      primaryForeground: "#ffffff",
      accent: "#d9a5b3",
      background: "#f8f6fb",
      surface: "#ffffff",
      foreground: "#2a2433",
      muted: "#6e667a",
      border: "#e6e0ee",
      radius: 20,
      headingFont: "cormorant",
      bodyFont: "dmsans",
    },
  },
  {
    name: "Minimal",
    theme: {
      primary: "#111111",
      primaryForeground: "#ffffff",
      accent: "#b08d57",
      background: "#ffffff",
      surface: "#f6f6f6",
      foreground: "#111111",
      muted: "#666666",
      border: "#e5e5e5",
      radius: 0,
      headingFont: "montserrat",
      bodyFont: "inter",
    },
  },
];

export const DEFAULT_THEME: Theme = THEME_PRESETS[0].theme;

/** localStorage key used by the colour panel for unsaved previews. */
export const THEME_PREVIEW_KEY = "bnb-theme-preview";

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Validates untrusted input and falls back to the default theme per field. */
export function sanitizeTheme(input: unknown, fallback: Theme = DEFAULT_THEME): Theme {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...fallback };
  for (const { key } of COLOR_FIELDS) {
    const v = src[key];
    if (typeof v === "string" && HEX.test(v)) (out[key] as string) = v.toLowerCase();
  }
  const r = Number(src.radius);
  if (Number.isFinite(r)) out.radius = Math.min(32, Math.max(0, Math.round(r)));
  if (typeof src.headingFont === "string" && src.headingFont in FONT_OPTIONS)
    out.headingFont = src.headingFont as FontKey;
  if (typeof src.bodyFont === "string" && src.bodyFont in FONT_OPTIONS)
    out.bodyFont = src.bodyFont as FontKey;
  return out;
}

export function themeToCssVars(theme: Theme): Record<string, string> {
  return {
    "--primary": theme.primary,
    "--primary-foreground": theme.primaryForeground,
    "--accent": theme.accent,
    "--background": theme.background,
    "--surface": theme.surface,
    "--foreground": theme.foreground,
    "--muted": theme.muted,
    "--border": theme.border,
    "--radius": `${theme.radius}px`,
    "--heading-font": FONT_OPTIONS[theme.headingFont].stack,
    "--body-font": FONT_OPTIONS[theme.bodyFont].stack,
  };
}

/** Writes a theme to the <html> element (client only). */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(themeToCssVars(theme))) root.style.setProperty(k, v);
}

/**
 * Inline script that runs before first paint and applies an unsaved preview
 * from localStorage, so visitors playing with the panel don't see a flash of
 * the saved theme on every navigation / refresh. Skipped in the admin area.
 */
export function themePreviewScript() {
  const fonts = Object.fromEntries(Object.entries(FONT_OPTIONS).map(([k, v]) => [k, v.stack]));
  return `(function(){try{if(location.pathname.indexOf("/admin")===0)return;var t=JSON.parse(localStorage.getItem(${JSON.stringify(
    THEME_PREVIEW_KEY,
  )})||"null");if(!t)return;var f=${JSON.stringify(
    fonts,
  )};var m={primary:"--primary",primaryForeground:"--primary-foreground",accent:"--accent",background:"--background",surface:"--surface",foreground:"--foreground",muted:"--muted",border:"--border"};var s=document.documentElement.style;for(var k in m){if(/^#[0-9a-fA-F]{6}$/.test(t[k]))s.setProperty(m[k],t[k]);}if(typeof t.radius==="number")s.setProperty("--radius",t.radius+"px");if(f[t.headingFont])s.setProperty("--heading-font",f[t.headingFont]);if(f[t.bodyFont])s.setProperty("--body-font",f[t.bodyFont]);}catch(e){}})();`;
}
