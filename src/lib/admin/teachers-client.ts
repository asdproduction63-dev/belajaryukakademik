import type { TeacherFormValues } from "./teacher-schema";

type Field = keyof TeacherFormValues;

const OFFLINE = "Tidak bisa terhubung. Periksa internetmu lalu coba lagi.";

type Answer = {
  teacher?: { id: string };
  error?: string;
  fields?: Partial<Record<Field, string>>;
};

function failure(status: number, json: Answer): { ok: false; field?: Field; error: string } {
  if (status === 401 || status === 403) {
    return { ok: false, error: json.error ?? "Sesi admin berakhir. Masuk lagi lalu coba lagi." };
  }
  const [field, message] = Object.entries(json.fields ?? {})[0] ?? [];
  if (field && message) return { ok: false, field: field as Field, error: message };
  return { ok: false, error: json.error ?? "Gagal menyimpan. Coba lagi sebentar lagi." };
}

/** Adds a teacher (POST /api/admin/teachers) or saves an edit (PATCH .../:id). */
export async function saveTeacher(
  values: TeacherFormValues,
  id?: string,
): Promise<{ ok: true } | { ok: false; field?: Field; error: string }> {
  try {
    const response = await fetch(id ? `/api/admin/teachers/${id}` : "/api/admin/teachers", {
      method: id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = (await response.json().catch(() => ({}))) as Answer;
    return response.ok ? { ok: true } : failure(response.status, json);
  } catch {
    return { ok: false, error: OFFLINE };
  }
}

/** Removes a teacher profile (DELETE /api/admin/teachers/:id). */
export async function removeTeacher(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(`/api/admin/teachers/${id}`, { method: "DELETE" });
    if (response.ok) return { ok: true };
    const json = (await response.json().catch(() => ({}))) as Answer;
    return { ok: false, error: failure(response.status, json).error };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}
