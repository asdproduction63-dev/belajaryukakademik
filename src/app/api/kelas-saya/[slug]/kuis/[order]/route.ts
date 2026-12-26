import { getSessionUser } from "@/lib/auth/session";
import { refreshCertificate } from "@/lib/certificates/issue";
import { readJsonBody } from "@/lib/http";
import type { ClassroomQuizResponse } from "@/lib/quiz/client";
import { submitOwnedQuiz } from "@/lib/quiz/repository";
import { SubmitQuizSchema } from "@/lib/quiz/schema";
import { routes } from "@/lib/routes";

const ERRORS = {
  not_owned: { status: 404, error: "Kelas ini tidak ada di Kelas Saya" },
  lesson_not_found: { status: 404, error: "Pertemuan tidak ditemukan" },
  no_quiz: { status: 404, error: "Kuis ini sedang tidak diterbitkan" },
  stale: { status: 409, error: "Kuis ini baru saja diperbarui pengajar. Muat ulang halaman untuk mengerjakan versi terbarunya." },
} as const;

const headers = { "Cache-Control": "no-store" };

/**
 * POST /api/kelas-saya/:slug/kuis/:order with `{ "answers": { questionId: optionId } }`.
 * Grades and stores one attempt of the signed-in owner, and answers with the
 * score, the key and the explanations. Issues the certificate when this attempt
 * was the last requirement.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/kelas-saya/[slug]/kuis/[order]">) {
  const { slug, order } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Sesimu sudah berakhir. Masuk lagi untuk mengirim jawaban.",
        signInUrl: routes.signInThen(routes.learn(slug)),
      },
      { status: 401, headers },
    );
  }
  const body = await readJsonBody(request, SubmitQuizSchema);
  if ("response" in body) return body.response;

  const orderIndex = Number(order);
  const submitted = await submitOwnedQuiz({ userId: user.id, slug, order: orderIndex, answers: body.data.answers });
  if (!submitted.ok) {
    const { status, error } = ERRORS[submitted.reason];
    return Response.json({ error }, { status, headers });
  }
  const { progress, certificate } = await refreshCertificate(submitted.enrollmentId, submitted.courseId);
  const response: ClassroomQuizResponse = {
    result: submitted.result,
    lessonDone: progress.lessons.some((lesson) => lesson.orderIndex === orderIndex && lesson.done),
    certificateCode: certificate.code,
  };
  return Response.json(response, { headers });
}
