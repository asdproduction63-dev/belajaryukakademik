import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * First gate for the admin panel: a request without a session cookie never
 * reaches an admin page or API. It only looks at the cookie, so it cannot tell
 * a student from an admin or a stale cookie from a live one; every admin page
 * (requireAdmin) and API (requireAdminApi) checks the session and role itself.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Masuk dengan akun admin dulu", signInUrl: "/admin/masuk" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const signIn = new URL("/admin/masuk", request.url);
  signIn.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(signIn);
}

export const config = {
  // The admin sign-in page itself stays open.
  matcher: ["/admin", "/admin/((?!masuk(?:/|$)).*)", "/api/admin/:path*"],
};
