import { z } from "zod";

import { requireAdminApi } from "@/lib/admin/guard";
import { lessonErrorResponse } from "@/lib/admin/lesson-errors";
import { reorderLessons } from "@/lib/admin/lessons-repository";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

const OrderSchema = z.object({
  lessonIds: z.array(z.uuid("Id pertemuan tidak valid.")).max(500),
});

type Ctx = RouteContext<"/api/admin/courses/[id]/lessons/order">;

/**
 * PUT /api/admin/courses/:id/lessons/order — body { lessonIds: [...] }: every
 * lesson of the course, once each, first to last. 200 with the lessons in their
 * new order; 409 when the list does not match the stored lessons.
 */
export async function PUT(request: Request, ctx: Ctx) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, OrderSchema);
  if ("response" in body) return body.response;

  const result = await reorderLessons((await ctx.params).id, body.data.lessonIds);
  if (!result.ok) return lessonErrorResponse(result.reason);
  revalidateCatalog();
  return Response.json({ lessons: result.lessons }, { headers: { "Cache-Control": "no-store" } });
}
