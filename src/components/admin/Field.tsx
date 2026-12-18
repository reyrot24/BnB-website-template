import type { InputHTMLAttributes, ReactNode } from "react";

/** Label + input shorthand for admin forms. */
export function Field({
  label,
  hint,
  className = "",
  children,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; children?: ReactNode }) {
  const id = input.id ?? input.name;
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      {children ?? <input id={id} className="input" {...input} />}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
