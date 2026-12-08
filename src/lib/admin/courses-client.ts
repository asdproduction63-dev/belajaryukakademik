import type { CourseFormValues } from "./course-schema";

export type SaveCourseResult =
  | { ok: true; id: string }
  | { ok: false; field?: keyof CourseFormValues; error: string };

const OFFLINE = "Tidak bisa terhubung. Periksa internetmu lalu coba lagi.";

/** Sends JSON to an admin course endpoint and reads its answer. */
async function send(url: string, method: "POST" | "PATCH" | "PUT", body: object) {
  const response = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await response.json().catch(() => ({}))) as {
    course?: { id: string };
    error?: string;
    field?: keyof CourseFormValues;
    fields?: Partial<Record<keyof CourseFormValues, string>>;
  };
  return { response, json };
}

/** Failure shape from an admin course endpoint's answer. */
function failure(
  status: number,
  json: Awaited<ReturnType<typeof send>>["json"],
): { ok: false; field?: keyof CourseFormValues; error: string } {
  if (status === 401 || status === 403) {
    return { ok: false, error: json.error ?? "Sesi admin berakhir. Masuk lagi lalu coba lagi." };
  }
  const [field, message] = Object.entries(json.fields ?? {})[0] ?? [];
  if (field && message) return { ok: false, field: field as keyof CourseFormValues, error: message };
  return {
    ok: false,
    field: json.field,
    error: json.error ?? "Gagal menyimpan. Coba lagi sebentar lagi.",
  };
}

/** Adds a course (POST /api/admin/courses) or saves an edit (PATCH .../:id). */
export async function saveCourse(values: CourseFormValues, id?: string): Promise<SaveCourseResult> {
  try {
    const { response, json } = id
      ? await send(`/api/admin/courses/${id}`, "PATCH", values)
      : await send("/api/admin/courses", "POST", values);
    if (response.ok && json.course) return { ok: true, id: json.course.id };
    return failure(response.status, json);
  } catch {
    return { ok: false, error: OFFLINE };
  }
}

/** Shows or hides a course in the catalog (PUT .../:id/publication). */
export async function setPublished(
  id: string,
  isPublished: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { response, json } = await send(`/api/admin/courses/${id}/publication`, "PUT", { isPublished });
    if (response.ok) return { ok: true };
    return { ok: false, error: failure(response.status, json).error };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}
