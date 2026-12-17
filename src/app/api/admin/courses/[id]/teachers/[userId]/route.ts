import { requireAdminApi } from "@/lib/admin/guard";
import { removeCourseTeacher } from "@/lib/teaching/repository";

/** DELETE /api/admin/courses/:id/teachers/:userId — takes the access away. 204, also when there was none. */
export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/admin/courses/[id]/teachers/[userId]">,
) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const { id, userId } = await ctx.params;
  await removeCourseTeacher(id, userId);
  return new Response(null, { status: 204 });
}
