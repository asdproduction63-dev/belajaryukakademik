import { z } from "zod";

import { requireAdminApi } from "@/lib/admin/guard";
import { readJsonBody } from "@/lib/http";
import { addCourseTeacher } from "@/lib/teaching/repository";

const NO_STORE = { "Cache-Control": "no-store" };

const ERRORS = {
  course_not_found: { status: 404, error: "Kelas tidak ditemukan" },
  not_guru: { status: 404, error: "Akun guru ini tidak ditemukan. Muat ulang halaman lalu coba lagi." },
} as const;

/**
 * POST /api/admin/courses/:id/teachers — body `{ userId }` of a guru account,
 * which may then run this course's live sessions. Admin only.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/admin/courses/[id]/teachers">) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, z.object({ userId: z.string().min(1).max(64) }));
  if ("response" in body) return body.response;

  const result = await addCourseTeacher((await ctx.params).id, body.data.userId);
  if (!result.ok) {
    const { status, error } = ERRORS[result.reason];
    return Response.json({ error }, { status, headers: NO_STORE });
  }
  return Response.json({ teacher: result.teacher }, { status: 201, headers: NO_STORE });
}
