import { requireAdminApi } from "@/lib/admin/guard";
import { lessonErrorResponse } from "@/lib/admin/lesson-errors";
import { LessonFormSchema } from "@/lib/admin/lesson-schema";
import { createLesson, listAdminLessons } from "@/lib/admin/lessons-repository";
import { findAdminCourse } from "@/lib/admin/courses-repository";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

const NO_STORE = { "Cache-Control": "no-store" };

type Ctx = RouteContext<"/api/admin/courses/[id]/lessons">;

/** GET /api/admin/courses/:id/lessons — the course's lessons in order, text and videos included. Admin only. */
export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const course = await findAdminCourse((await ctx.params).id);
  if (!course) return lessonErrorResponse("course_not_found");
  return Response.json({ lessons: await listAdminLessons(course.id) }, { headers: NO_STORE });
}

/**
 * POST /api/admin/courses/:id/lessons — add a lesson at the end. Body: title,
 * videoUrl (https or ""), content, isPreview. 201 with the lesson; 400 invalid
 * (with `fields`); 409 when it would exceed the free-preview limit.
 */
export async function POST(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, LessonFormSchema);
  if ("response" in body) return body.response;

  const result = await createLesson((await ctx.params).id, body.data);
  if (!result.ok) return lessonErrorResponse(result.reason);
  revalidateCatalog();
  return Response.json({ lesson: result.lesson }, { status: 201, headers: NO_STORE });
}
