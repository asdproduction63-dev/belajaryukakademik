import { courseErrorResponse } from "@/lib/admin/course-errors";
import { CoursePatchSchema } from "@/lib/admin/course-schema";
import {
  deleteCourse,
  findAdminCourse,
  updateCourse,
} from "@/lib/admin/courses-repository";
import { requireAdminApi } from "@/lib/admin/guard";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

const NO_STORE = { "Cache-Control": "no-store" };

type Ctx = RouteContext<"/api/admin/courses/[id]">;

/** GET /api/admin/courses/:id — one course, shown or hidden. Admin only. */
export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const course = await findAdminCourse((await ctx.params).id);
  if (!course) return courseErrorResponse("not_found");
  return Response.json({ course }, { headers: NO_STORE });
}

/**
 * PATCH /api/admin/courses/:id — change any fields: info, price, or
 * { "isPublished": true|false } to show or hide it. A course without lessons
 * cannot be shown (409). A new price applies to new orders only.
 */
export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, CoursePatchSchema);
  if ("response" in body) return body.response;

  const result = await updateCourse((await ctx.params).id, body.data);
  if (!result.ok) return courseErrorResponse(result.reason);
  revalidateCatalog();
  return Response.json({ course: result.course }, { headers: NO_STORE });
}

/**
 * DELETE /api/admin/courses/:id — only a course nobody ordered; its lessons go
 * with it. 409 when it has orders or students: hide it instead.
 */
export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const result = await deleteCourse((await ctx.params).id);
  if (!result.ok) return courseErrorResponse(result.reason);
  revalidateCatalog();
  return new Response(null, { status: 204 });
}
