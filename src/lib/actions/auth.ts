"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession } from "../auth";
import { readDb } from "../db";
import { str } from "../form";
import { verifyPassword } from "../password";
import type { ActionState } from "../types";

export async function login(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const db = await readDb();

  const ok = email === db.admin.email.toLowerCase() && (await verifyPassword(password, db.admin.passwordHash));
  if (!ok) return { error: "Invalid email or password." };

  await createSession(db.admin.email);
  const next = str(fd, "next");
  // Only allow redirecting to internal admin paths.
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
