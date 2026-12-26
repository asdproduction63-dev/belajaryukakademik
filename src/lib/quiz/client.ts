import type { QuizAnswers, QuizResult } from "./types";

export type SubmitResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** What the classroom quiz answers with: the result, and the certificate once earned. */
export type ClassroomQuizResponse = {
  result: QuizResult;
  lessonDone: boolean;
  certificateCode: string | null;
};

export type SampleQuizResponse = { result: QuizResult };

/** Sends the answers to be graded; a failure carries the message to show. */
export async function submitQuiz<T extends { result: QuizResult }>(
  endpoint: string,
  answers: QuizAnswers,
): Promise<SubmitResult<T>> {
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
  } catch {
    return {
      ok: false,
      error:
        "Jawaban belum terkirim karena koneksi terputus. Pilihanmu masih ada di halaman ini, coba kirim lagi.",
    };
  }
  const body: Partial<T> & { error?: string } = await response.json().catch(() => ({}));
  if (!response.ok || !body.result) {
    return { ok: false, error: body.error ?? "Jawaban belum bisa dinilai. Coba kirim lagi sebentar lagi." };
  }
  return { ok: true, data: body as T };
}
