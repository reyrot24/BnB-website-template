import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session-token";

/**
 * Optimistic auth check: bounce signed-out visitors away from /admin before
 * rendering anything. Pages and server actions still verify the session
 * themselves (see `requireAdmin` in src/lib/auth.ts).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = pathname === "/admin/login";

  if (!session && !isLogin) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  // (Signed-in users visiting /admin/login are redirected by the page itself,
  // which can also check the session against the current admin account.)
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
