"use client";

import { Check } from "lucide-react";
import { COLOR_FIELDS, FONT_OPTIONS, THEME_PRESETS, type FontKey, type Theme } from "@/lib/theme";

const same = (a: Theme, b: Theme) => (Object.keys(a) as (keyof Theme)[]).every((k) => a[k] === b[k]);

/** Controlled editor for every theme token. Used by the floating panel and the admin settings. */
export function ThemeEditor({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  const set = <K extends keyof Theme>(key: K, v: Theme[K]) => onChange({ ...value, [key]: v });

  return (
    <div className="space-y-6">
      <section>
        <h4 className="mb-2 font-sans text-xs font-semibold tracking-wider text-muted uppercase">Presets</h4>
        <div className="grid grid-cols-2 gap-2">
          {THEME_PRESETS.map((p) => {
            const active = same(p.theme, value);
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => onChange(p.theme)}
                className={`flex items-center gap-2 rounded-btn border p-2 text-left text-xs transition ${
                  active ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/50"
                }`}
                style={{ background: p.theme.background, color: p.theme.foreground }}
              >
                <span className="flex -space-x-1">
                  {[p.theme.primary, p.theme.accent, p.theme.surface].map((c, i) => (
                    <span key={i} className="size-4 rounded-full border border-black/10" style={{ background: c }} />
                  ))}
                </span>
                <span className="flex-1 truncate font-medium">{p.name}</span>
                {active && <Check className="size-3.5" />}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h4 className="mb-2 font-sans text-xs font-semibold tracking-wider text-muted uppercase">Colours</h4>
        <div className="space-y-2">
          {COLOR_FIELDS.map(({ key, label, hint }) => (
            <ColorRow
              key={key}
              label={label}
              hint={hint}
              value={value[key] as string}
              onChange={(v) => set(key, v as never)}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h4 className="font-sans text-xs font-semibold tracking-wider text-muted uppercase">Typography & shape</h4>
        <FontSelect label="Heading font" value={value.headingFont} onChange={(v) => set("headingFont", v)} />
        <FontSelect label="Body font" value={value.bodyFont} onChange={(v) => set("bodyFont", v)} />
        <div>
          <label className="label flex justify-between">
            <span>Corner radius</span>
            <span className="font-normal text-muted">{value.radius}px</span>
          </label>
          <input
            type="range"
            min={0}
            max={32}
            value={value.radius}
            onChange={(e) => set("radius", Number(e.target.value))}
            className="w-full accent-[var(--primary)]"
          />
        </div>
      </section>
    </div>
  );
}

function ColorRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-btn border border-border shadow-sm">
        <span className="absolute inset-0" style={{ background: value }} />
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          aria-label={label}
        />
      </label>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-foreground">{label}</div>
        <div className="truncate text-xs text-muted">{hint}</div>
      </div>
      <input
        key={value}
        defaultValue={value}
        onBlur={(e) => {
          const v = e.target.value.trim();
          if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v.toLowerCase());
          else e.target.value = value;
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="input w-24 px-2 py-1.5 font-mono text-xs uppercase"
        spellCheck={false}
        aria-label={`${label} hex value`}
      />
    </div>
  );
}

function FontSelect({ label, value, onChange }: { label: string; value: FontKey; onChange: (v: FontKey) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value as FontKey)} className="input">
        {(Object.keys(FONT_OPTIONS) as FontKey[]).map((k) => (
          <option key={k} value={k} style={{ fontFamily: FONT_OPTIONS[k].stack }}>
            {FONT_OPTIONS[k].label}
          </option>
        ))}
      </select>
    </div>
  );
}
