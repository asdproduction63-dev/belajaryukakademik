import { z } from "zod";

import { courseErrorResponse } from "@/lib/admin/course-errors";
import { updateCourse } from "@/lib/admin/courses-repository";
import { requireAdminApi } from "@/lib/admin/guard";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

const PublicationSchema = z.object({
  isPublished: z.boolean({ error: "Isi isPublished dengan true atau false." }),
});

type Ctx = RouteContext<"/api/admin/courses/[id]/publication">;

/**
 * PUT /api/admin/courses/:id/publication — body { isPublished }: show the
 * course in the public catalog (it can be bought at once) or hide it. A hidden
 * course stays open to the students who bought it. 409 when showing a course
 * without lessons. Same rule as PATCH /api/admin/courses/:id.
 */
export async function PUT(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, PublicationSchema);
  if ("response" in body) return body.response;

  const result = await updateCourse((await ctx.params).id, {
    isPublished: body.data.isPublished,
  });
  if (!result.ok) return courseErrorResponse(result.reason);
  revalidateCatalog();
  return Response.json({ course: result.course }, { headers: { "Cache-Control": "no-store" } });
}
