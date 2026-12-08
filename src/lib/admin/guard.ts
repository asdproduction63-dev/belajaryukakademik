import "server-only";

import { redirect } from "next/navigation";

import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

/**
 * Every admin page calls this first (layouts do not re-run on navigation, so
 * the check lives in pages). Signed out: to the admin sign-in, then back to `path`.
 * Signed in without the admin role: null, and the page shows AdminForbidden.
 */
export async function requireAdmin(path: string): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) redirect(routes.adminSignInThen(path));
  return user.role === "admin" ? user : null;
}

/**
 * The same check for admin route handlers (/api/admin/*) and server actions:
 * the admin, or the JSON response to send instead (401 signed out, 403 not an
 * admin). The role is read from the database on every request, so removing it
 * takes effect at once.
 */
export async function requireAdminApi(): Promise<
  { admin: SessionUser } | { response: Response }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      response: Response.json(
        { error: "Masuk dengan akun admin dulu", signInUrl: routes.adminSignIn },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  if (user.role !== "admin") {
    return {
      response: Response.json(
        { error: "Akun ini tidak punya akses ke panel admin" },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  return { admin: user };
}
