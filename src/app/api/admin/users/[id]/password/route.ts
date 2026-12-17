import { headers } from "next/headers";

import { db } from "@/db";
import { requireAdminApi } from "@/lib/admin/guard";
import { ResetPasswordSchema } from "@/lib/admin/user-schema";
import { auth } from "@/lib/auth/auth";
import { setPassword } from "@/lib/auth/set-password";
import { readJsonBody } from "@/lib/http";

const NO_STORE = { "Cache-Control": "no-store" };

type Ctx = RouteContext<"/api/admin/users/[id]/password">;

/**
 * PUT /api/admin/users/:id/password — body { "password": "…" }. Replaces the
 * password, unlocks the account, and signs it out on every device. An admin
 * resetting their own account keeps the session they are using.
 */
export async function PUT(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, ResetPasswordSchema);
  if ("response" in body) return body.response;

  const { id } = await ctx.params;
  const own =
    id === gate.admin.id ? await auth.api.getSession({ headers: await headers() }) : null;
  if (!(await setPassword(db, id, body.data.password, own?.session.id))) {
    return Response.json({ error: "Akun tidak ditemukan." }, { status: 404, headers: NO_STORE });
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
}
