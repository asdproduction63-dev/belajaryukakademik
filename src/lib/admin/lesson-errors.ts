import type { LessonFailureReason } from "./lessons-repository";
import { MAX_PREVIEW_LESSONS } from "./lesson-schema";

/** Admin lesson API failures: HTTP status, message, and the form field it belongs to. */
export const LESSON_ERRORS: Record<
  LessonFailureReason,
  { status: number; error: string; field?: string }
> = {
  course_not_found: { status: 404, error: "Kelas tidak ditemukan" },
  lesson_not_found: {
    status: 404,
    error: "Pertemuan ini tidak ditemukan. Mungkin sudah dihapus; muat ulang halaman.",
  },
  too_many_previews: {
    status: 409,
    field: "isPreview",
    error: `Maksimal ${MAX_PREVIEW_LESSONS} pertemuan jadi pratinjau gratis. Matikan pratinjau di pertemuan lain dulu.`,
  },
  last_lesson: {
    status: 409,
    error: "Kelas yang tayang perlu minimal satu pertemuan. Sembunyikan kelasnya dulu untuk menghapus pertemuan terakhir.",
  },
  bad_order: {
    status: 409,
    error: "Urutan tidak cocok dengan pertemuan yang tersimpan. Muat ulang halaman lalu coba lagi.",
  },
};

/** The JSON response for a failure reason. */
export function lessonErrorResponse(reason: LessonFailureReason): Response {
  const { status, ...body } = LESSON_ERRORS[reason];
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
