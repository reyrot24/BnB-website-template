"use client";

import { useState, useTransition } from "react";
import { ThemeEditor } from "@/components/theme/ThemeEditor";
import { FormAlert } from "@/components/ui/FormAlert";
import { saveTheme } from "@/lib/actions/admin";
import { applyTheme, THEME_PREVIEW_KEY, type Theme } from "@/lib/theme";
import type { ActionState } from "@/lib/types";

/** Edit and save the site-wide theme. Changes preview live on this page. */
export function AppearanceSettings({ saved, showThemePanel }: { saved: Theme; showThemePanel: boolean }) {
  const [theme, setTheme] = useState(saved);
  const [panel, setPanel] = useState(showThemePanel);
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(theme) !== JSON.stringify(saved) || panel !== showThemePanel;

  return (
    <div className="space-y-5">
      <ThemeEditor
        value={theme}
        onChange={(t) => {
          setTheme(t);
          setState(null);
          applyTheme(t);
        }}
      />
      <label className="flex items-start gap-3 rounded-btn border border-border p-3 text-sm">
        <input type="checkbox" checked={panel} onChange={(e) => setPanel(e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
        <span>
          <span className="font-medium">Show the “Customise” colour panel to visitors</span>
          <span className="block text-xs text-muted">
            Handy while showcasing the template. Turn off for a live site — you&apos;ll still see it while signed in.
          </span>
        </span>
      </label>
      <FormAlert state={state} />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending || !dirty}
          className="btn-primary"
          onClick={() =>
            start(async () => {
              const res = await saveTheme(theme, panel);
              try {
                localStorage.removeItem(THEME_PREVIEW_KEY);
              } catch {}
              setState(res);
            })
          }
        >
          {pending ? "Saving…" : "Save appearance"}
        </button>
        <button
          type="button"
          disabled={pending || !dirty}
          className="btn-ghost"
          onClick={() => {
            setTheme(saved);
            setPanel(showThemePanel);
            applyTheme(saved);
          }}
        >
          Discard changes
        </button>
      </div>
    </div>
  );
}
