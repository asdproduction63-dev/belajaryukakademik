import { createFirstAdmin, needsFirstAdmin } from "@/lib/auth/first-admin";
import { SignUpSchema } from "@/lib/auth/schemas";
import { readJsonBody } from "@/lib/http";

const headers = { "Cache-Control": "no-store" };

const closed = () =>
  Response.json({ error: "Akun admin pertama sudah dibuat. Masuk dengan akun itu." }, { status: 409, headers });

/**
 * POST /api/admin-pertama with name, email, password: the first admin of a new
 * installation. 409 once any account exists. Outside /api/admin, which the proxy
 * keeps for signed-in admins.
 */
export async function POST(request: Request) {
  if (!(await needsFirstAdmin())) return closed();
  const body = await readJsonBody(request, SignUpSchema);
  if ("response" in body) return body.response;
  if (!(await createFirstAdmin(body.data))) return closed();
  return Response.json({ ok: true }, { status: 201, headers });
}
