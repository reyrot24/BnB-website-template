import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDb } from "./db";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession } from "./session-token";

export async function createSession(email: string) {
  const token = await signSession(email);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Returns the admin email if the request carries a valid session for the current admin. */
export async function getAdmin(): Promise<string | null> {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const db = await readDb();
  // Changing the admin email invalidates old sessions.
  return session.sub === db.admin.email ? session.sub : null;
}

/**
 * Guard for admin pages and server actions. `proxy.ts` already redirects
 * signed-out visitors, but every action re-checks so it can't be called directly.
 */
export async function requireAdmin(): Promise<string> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
