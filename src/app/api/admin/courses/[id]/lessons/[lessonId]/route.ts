import { requireAdminApi } from "@/lib/admin/guard";
import { lessonErrorResponse } from "@/lib/admin/lesson-errors";
import { LessonFormSchema } from "@/lib/admin/lesson-schema";
import { deleteLesson, updateLesson } from "@/lib/admin/lessons-repository";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

type Ctx = RouteContext<"/api/admin/courses/[id]/lessons/[lessonId]">;

/**
 * PATCH /api/admin/courses/:id/lessons/:lessonId — save a lesson; the body is
 * the whole lesson, as for POST. Its place in the order stays.
 */
export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, LessonFormSchema);
  if ("response" in body) return body.response;

  const { id, lessonId } = await ctx.params;
  const result = await updateLesson(id, lessonId, body.data);
  if (!result.ok) return lessonErrorResponse(result.reason);
  revalidateCatalog();
  return Response.json({ lesson: result.lesson }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * DELETE /api/admin/courses/:id/lessons/:lessonId — the later lessons move up
 * one place. 409 for the last lesson of a course in the catalog.
 */
export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const { id, lessonId } = await ctx.params;
  const result = await deleteLesson(id, lessonId);
  if (!result.ok) return lessonErrorResponse(result.reason);
  revalidateCatalog();
  return new Response(null, { status: 204 });
}
