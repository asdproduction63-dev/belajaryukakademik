/**
 * Browser side of PUT /api/kelas-saya/:slug/progres/:order. Resolves with the
 * saved state, or with an error message ready to show the student.
 */
export async function saveLessonDone(
  slug: string,
  order: number,
  done: boolean,
): Promise<{ ok: true; done: boolean } | { ok: false; error: string }> {
  let response: Response;
  try {
    response = await fetch(`/api/kelas-saya/${slug}/progres/${order}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done }),
    });
  } catch {
    return {
      ok: false,
      error: "Tidak bisa tersambung. Periksa koneksimu lalu coba lagi.",
    };
  }
  const body: { lesson?: { done: boolean }; error?: string } = await response
    .json()
    .catch(() => ({}));
  if (!response.ok || !body.lesson) {
    return {
      ok: false,
      error: body.error ?? "Progres belum tersimpan. Coba lagi sebentar lagi.",
    };
  }
  return { ok: true, done: body.lesson.done };
}
