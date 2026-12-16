import { requireAdminApi } from "@/lib/admin/guard";
import { UserRolePatchSchema } from "@/lib/admin/user-schema";
import { updateUserRole } from "@/lib/admin/users-repository";
import { readJsonBody } from "@/lib/http";

const NO_STORE = { "Cache-Control": "no-store" };

type Ctx = RouteContext<"/api/admin/users/[id]">;

/**
 * PATCH /api/admin/users/:id — change an account's role, body { "role": "guru" }.
 * An admin cannot change their own role, so the panel always keeps an admin.
 */
export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;

  const { id } = await ctx.params;
  if (id === gate.admin.id) {
    return Response.json(
      { error: "Peran akunmu sendiri tidak bisa diubah." },
      { status: 400, headers: NO_STORE },
    );
  }

  const body = await readJsonBody(request, UserRolePatchSchema);
  if ("response" in body) return body.response;

  if (!(await updateUserRole(id, body.data.role))) {
    return Response.json({ error: "Akun tidak ditemukan." }, { status: 404, headers: NO_STORE });
  }
  return Response.json({ user: { id, role: body.data.role } }, { headers: NO_STORE });
}
