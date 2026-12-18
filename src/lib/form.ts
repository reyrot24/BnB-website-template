/** Small helpers to read typed values out of FormData. */

export function str(fd: FormData, key: string, max = 5000): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function num(fd: FormData, key: string, fallback = 0): number {
  const raw = str(fd, key);
  if (raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function optionalNum(fd: FormData, key: string): number | null {
  const raw = str(fd, key);
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function bool(fd: FormData, key: string): boolean {
  const v = fd.get(key);
  return v === "on" || v === "true" || v === "1";
}

/** One item per line (or comma-separated), trimmed, empty lines dropped. */
export function lines(fd: FormData, key: string): string[] {
  return str(fd, key, 20000)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function all(fd: FormData, key: string): string[] {
  return fd
    .getAll(key)
    .filter((v): v is string => typeof v === "string")
    .map((s) => s.trim())
    .filter(Boolean);
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
