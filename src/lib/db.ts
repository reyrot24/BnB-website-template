import "server-only";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { connection } from "next/server";
import { hashPassword } from "./password";
import { createSeed } from "./seed";
import type { Database } from "./types";

/**
 * Tiny file-based database.
 *
 * Everything is stored in `data/db.json` so the template runs with zero
 * external services. To move to a real database later, re-implement
 * `readDb` / `updateDb` (e.g. with Prisma, Drizzle, Supabase…) — the rest of
 * the app only talks to these two functions.
 */

// Vercel's application directory is read-only. Use its writable temporary
// filesystem for demo deployments; changes are ephemeral and may disappear.
export const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "bnb-template")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export const DEFAULT_ADMIN_PASSWORD = "admin123";

// Shared across module instances (bundlers may load this file more than once).
const state = globalThis as unknown as { __bnbDbQueue?: Promise<unknown>; __bnbDbInit?: Promise<void> };
state.__bnbDbQueue ??= Promise.resolve();

/** Creates data/db.json with demo content the first time the app runs. */
function ensureDb(): Promise<void> {
  state.__bnbDbInit ??= fs.access(DB_FILE).catch(async () => {
    await save(createSeed(await hashPassword(DEFAULT_ADMIN_PASSWORD)));
  });
  return state.__bnbDbInit;
}

async function load(): Promise<Database> {
  await ensureDb();
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8")) as Database;
  } catch (err) {
    // The file was deleted while the server was running: re-seed.
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    state.__bnbDbInit = undefined;
    await ensureDb();
    return JSON.parse(await fs.readFile(DB_FILE, "utf8")) as Database;
  }
}

async function save(db: Database) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, DB_FILE);
}

/** Read the whole database. Always runs at request time (never prerendered). */
export async function readDb(): Promise<Database> {
  await connection();
  // Wait for pending writes so we never read a half-applied change.
  await state.__bnbDbQueue!.catch(() => {});
  return load();
}

/**
 * Apply a mutation atomically. Writes are serialised through a queue so two
 * concurrent requests can't overwrite each other's changes.
 */
export function updateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = state.__bnbDbQueue!.catch(() => {}).then(async () => {
    const db = await load();
    const result = await fn(db);
    await save(db);
    return result;
  });
  state.__bnbDbQueue = run;
  return run;
}

export async function resetDb() {
  return updateDb(async (db) => {
    const fresh = createSeed(db.admin.passwordHash);
    fresh.admin = db.admin; // keep the current login
    Object.assign(db, fresh);
  });
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
