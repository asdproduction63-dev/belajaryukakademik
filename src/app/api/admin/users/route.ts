import { requireAdminApi } from "@/lib/admin/guard";
import { CreateUserSchema } from "@/lib/admin/user-schema";
import { createUserAccount } from "@/lib/admin/users-repository";
import { readJsonBody } from "@/lib/http";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/admin/users — add an account. Body: name, email, password, and
 * role (guru, student, or admin). 201 with the new account; 409 when the email
 * is taken (with `fields.email`).
 */
export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, CreateUserSchema);
  if ("response" in body) return body.response;

  const created = await createUserAccount(body.data);
  if (!created.ok) {
    return Response.json(
      { error: created.error, fields: { [created.field]: created.error } },
      { status: 409, headers: NO_STORE },
    );
  }
  return Response.json({ user: created.user }, { status: 201, headers: NO_STORE });
}
