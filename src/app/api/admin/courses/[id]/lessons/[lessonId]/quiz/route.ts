import { requireAdminApi } from "@/lib/admin/guard";
import { lessonErrorResponse } from "@/lib/admin/lesson-errors";
import { saveQuiz } from "@/lib/admin/quiz-repository";
import { QuizFormSchema } from "@/lib/admin/quiz-schema";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

/**
 * PUT /api/admin/courses/:id/lessons/:lessonId/quiz: creates or replaces the
 * lesson's quiz, settings and questions together. Marking it as the free sample
 * takes the mark off the course's other quiz. Answers with the stored quiz.
 */
export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/admin/courses/[id]/lessons/[lessonId]/quiz">,
) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, QuizFormSchema);
  if ("response" in body) return body.response;

  const { id, lessonId } = await ctx.params;
  const result = await saveQuiz(id, lessonId, body.data);
  if (!result.ok) {
    if (result.reason !== "stale_questions") return lessonErrorResponse(result.reason);
    return Response.json(
      { error: "Soal kuis ini sudah diubah di tempat lain. Muat ulang halaman supaya melihat versi terbaru." },
      { status: 409, headers: { "Cache-Control": "no-store" } },
    );
  }
  revalidateCatalog();
  return Response.json({ quiz: result.quiz }, { headers: { "Cache-Control": "no-store" } });
}
