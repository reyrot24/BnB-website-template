import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DATA_DIR, newId } from "./db";

/** Uploaded images live in data/uploads and are served by app/uploads/[file]/route.ts. */
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

export async function saveUpload(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG, WebP, GIF or AVIF images are allowed.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Images must be smaller than 6 MB.");
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${newId("img")}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

/** Deletes a previously uploaded file if the URL points at one (ignores external URLs). */
export async function removeUpload(url: string) {
  const m = /^\/uploads\/([\w.-]+)$/.exec(url);
  if (!m) return;
  await fs.rm(path.join(UPLOAD_DIR, m[1]), { force: true });
}
