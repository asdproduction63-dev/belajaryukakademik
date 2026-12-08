import { requireAdminApi } from "@/lib/admin/guard";

/**
 * GET /api/admin/me — the signed-in admin (id, name, email, role).
 * 401 when signed out, 403 for an account without the admin role.
 */
export async function GET() {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  return Response.json(
    { admin: gate.admin },
    { headers: { "Cache-Control": "no-store" } },
  );
}
