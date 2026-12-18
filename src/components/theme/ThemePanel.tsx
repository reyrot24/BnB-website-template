"use client";

import { Check, Copy, Palette, RotateCcw, Save, X } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { saveTheme } from "@/lib/actions/admin";
import { applyTheme, sanitizeTheme, THEME_PREVIEW_KEY, themeToCssVars, type Theme } from "@/lib/theme";
import { ThemeEditor } from "./ThemeEditor";

function readPreview(fallback: Theme): Theme | null {
  try {
    const raw = localStorage.getItem(THEME_PREVIEW_KEY);
    return raw ? sanitizeTheme(JSON.parse(raw), fallback) : null;
  } catch {
    return null;
  }
}

/**
 * Floating colour panel. Visitors can preview any palette (stored in their
 * browser only); a signed-in admin can save it as the site's default theme.
 * Hide it for production from Admin → Settings → Appearance.
 */
export function ThemePanel({ siteTheme, isAdmin }: { siteTheme: Theme; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(siteTheme);
  const [hasPreview, setHasPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  // Re-apply a stored preview after client-side navigation (e.g. coming back from /admin).
  useEffect(() => {
    const preview = readPreview(siteTheme);
    applyTheme(preview ?? siteTheme);
  }, [siteTheme]);

  function openPanel() {
    // Sync with any preview stored by a previous visit.
    const preview = readPreview(siteTheme);
    setTheme(preview ?? siteTheme);
    setHasPreview(Boolean(preview));
    setSaved(false);
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function update(next: Theme) {
    setTheme(next);
    setSaved(false);
    applyTheme(next);
    try {
      localStorage.setItem(THEME_PREVIEW_KEY, JSON.stringify(next));
    } catch {}
    setHasPreview(true);
  }

  function reset() {
    try {
      localStorage.removeItem(THEME_PREVIEW_KEY);
    } catch {}
    setTheme(siteTheme);
    applyTheme(siteTheme);
    setHasPreview(false);
  }

  async function copyCss() {
    const css = `:root {\n${Object.entries(themeToCssVars(theme))
      .map(([k, v]) => `  ${k}: ${v};`)
      .join("\n")}\n}`;
    await navigator.clipboard?.writeText(css);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function saveAsDefault() {
    start(async () => {
      const res = await saveTheme(theme);
      if (res?.ok) {
        try {
          localStorage.removeItem(THEME_PREVIEW_KEY);
        } catch {}
        setHasPreview(false);
        setSaved(true);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openPanel}
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-medium text-background shadow-lg transition hover:scale-105"
        aria-label="Customise colours"
      >
        <Palette className="size-4" />
        <span className="hidden sm:inline">Customise</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Theme customiser">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-full max-w-sm flex-col border-r border-border bg-background shadow-2xl">
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold">Customise theme</h3>
                <p className="text-xs text-muted">
                  {isAdmin ? "Preview, then save as the site default." : "Changes are previewed in your browser only."}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost p-2" aria-label="Close">
                <X className="size-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <ThemeEditor value={theme} onChange={update} />
            </div>

            <footer className="space-y-2 border-t border-border px-5 py-4">
              {isAdmin && (
                <button type="button" onClick={saveAsDefault} disabled={pending} className="btn-primary w-full">
                  {saved ? <Check className="size-4" /> : <Save className="size-4" />}
                  {saved ? "Saved as site default" : pending ? "Saving…" : "Save as site default"}
                </button>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={reset} disabled={!hasPreview} className="btn-outline flex-1">
                  <RotateCcw className="size-4" /> Reset
                </button>
                <button type="button" onClick={copyCss} className="btn-outline flex-1">
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy CSS"}
                </button>
              </div>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
