import type { LessonFormValues } from "./lesson-schema";

type Failure = { ok: false; error: string };

const OFFLINE = "Tidak bisa terhubung. Periksa internetmu lalu coba lagi.";

/** Calls an admin lesson endpoint; a failure carries the message to show. */
async function call<T>(url: string, method: string, body?: object): Promise<{ ok: true; json: T } | Failure> {
  try {
    const response = await fetch(url, {
      method,
      ...(body && { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
    });
    const json = (await response.json().catch(() => ({}))) as T & {
      error?: string;
      fields?: Record<string, string>;
    };
    if (response.ok) return { ok: true, json };
    if (response.status === 401 || response.status === 403) {
      return { ok: false, error: json.error ?? "Sesi admin berakhir. Masuk lagi lalu coba lagi." };
    }
    const fieldMessage = Object.values(json.fields ?? {})[0];
    return { ok: false, error: fieldMessage ?? json.error ?? "Gagal menyimpan. Coba lagi sebentar lagi." };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}

const base = (courseId: string) => `/api/admin/courses/${courseId}/lessons`;

/** Adds a lesson (POST) or saves an edit (PATCH .../:lessonId). */
export async function saveLesson(
  courseId: string,
  values: LessonFormValues,
  lessonId?: string,
): Promise<{ ok: true; id: string } | Failure> {
  const result = await call<{ lesson?: { id: string } }>(
    lessonId ? `${base(courseId)}/${lessonId}` : base(courseId),
    lessonId ? "PATCH" : "POST",
    values,
  );
  if (!result.ok) return result;
  return result.json.lesson ? { ok: true, id: result.json.lesson.id } : { ok: false, error: OFFLINE };
}

export async function deleteLesson(courseId: string, lessonId: string): Promise<{ ok: true } | Failure> {
  const result = await call(`${base(courseId)}/${lessonId}`, "DELETE");
  return result.ok ? { ok: true } : result;
}

/** Saves the order of all lessons in one request (PUT .../lessons/order). */
export async function reorderLessons(courseId: string, lessonIds: string[]): Promise<{ ok: true } | Failure> {
  const result = await call(`${base(courseId)}/order`, "PUT", { lessonIds });
  return result.ok ? { ok: true } : result;
}
