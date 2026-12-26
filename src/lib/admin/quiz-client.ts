import type { AdminQuiz, QuizFormValues } from "./quiz-schema";

/** PUT /api/admin/courses/:id/lessons/:lessonId/quiz: creates or replaces the lesson's quiz. */
export async function saveQuiz(
  courseId: string,
  lessonId: string,
  values: QuizFormValues,
): Promise<{ ok: true; quiz: AdminQuiz } | { ok: false; error: string }> {
  try {
    const response = await fetch(`/api/admin/courses/${courseId}/lessons/${lessonId}/quiz`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const json: { quiz?: AdminQuiz; error?: string; fields?: Record<string, string> } =
      await response.json().catch(() => ({}));
    if (response.ok && json.quiz) return { ok: true, quiz: json.quiz };
    return {
      ok: false,
      error:
        Object.values(json.fields ?? {})[0] ?? json.error ?? "Gagal menyimpan. Coba lagi sebentar lagi.",
    };
  } catch {
    return { ok: false, error: "Tidak bisa terhubung. Periksa internetmu lalu coba lagi." };
  }
}
