/** Admin course API failures: HTTP status, message, and the form field it belongs to. */
export const COURSE_ERRORS = {
  not_found: { status: 404, error: "Kelas tidak ditemukan" },
  slug_taken: {
    status: 409,
    field: "slug",
    error: "Slug ini sudah dipakai kelas lain. Ganti sedikit, misalnya tambahkan kelasnya.",
  },
  no_lessons: {
    status: 409,
    field: "isPublished",
    error: "Tambahkan minimal satu pertemuan sebelum menayangkan kelas ini.",
  },
  has_orders: {
    status: 409,
    error: "Kelas ini sudah pernah dipesan, jadi tidak bisa dihapus. Sembunyikan dari katalog saja.",
  },
} as const;

export type CourseErrorReason = keyof typeof COURSE_ERRORS;

/** The JSON response for a failure reason. */
export function courseErrorResponse(reason: CourseErrorReason): Response {
  const { status, ...body } = COURSE_ERRORS[reason];
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
