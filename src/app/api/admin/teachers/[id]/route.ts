import { requireAdminApi } from "@/lib/admin/guard";
import { TeacherPatchSchema } from "@/lib/admin/teacher-schema";
import {
  deleteTeacher,
  findAdminTeacher,
  updateTeacher,
} from "@/lib/admin/teachers-repository";
import { readJsonBody } from "@/lib/http";
import { revalidateTeachers } from "@/lib/teachers/queries";

const NO_STORE = { "Cache-Control": "no-store" };
const NOT_FOUND = () =>
  Response.json({ error: "Pengajar tidak ditemukan" }, { status: 404, headers: NO_STORE });

type Ctx = RouteContext<"/api/admin/teachers/[id]">;

/** GET /api/admin/teachers/:id — one profile, shown or hidden. Admin only. */
export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const teacher = await findAdminTeacher((await ctx.params).id);
  if (!teacher) return NOT_FOUND();
  return Response.json({ teacher }, { headers: NO_STORE });
}

/** PATCH /api/admin/teachers/:id — change any fields, e.g. { "isPublished": false }. */
export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, TeacherPatchSchema);
  if ("response" in body) return body.response;

  const teacher = await updateTeacher((await ctx.params).id, body.data);
  if (!teacher) return NOT_FOUND();
  revalidateTeachers();
  return Response.json({ teacher }, { headers: NO_STORE });
}

/** DELETE /api/admin/teachers/:id — remove the profile for good. 204. */
export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  if (!(await deleteTeacher((await ctx.params).id))) return NOT_FOUND();
  revalidateTeachers();
  return new Response(null, { status: 204 });
}
