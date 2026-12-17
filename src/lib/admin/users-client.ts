import type { UserRole } from "@/db/schema";

import type { CreateUserInput } from "./user-schema";

type Field = keyof CreateUserInput;

const OFFLINE = "Tidak bisa terhubung. Periksa internetmu lalu coba lagi.";

type Answer = {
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

/** Adds an account (POST /api/admin/users) with the role the admin picked. */
export async function createUserAccount(
  input: CreateUserInput,
): Promise<{ ok: true } | { ok: false; field?: Field; error: string }> {
  try {
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = (await response.json().catch(() => ({}))) as Answer;
    return response.ok ? { ok: true } : failure(response.status, json);
  } catch {
    return { ok: false, error: OFFLINE };
  }
}

/** Changes one account's role (PATCH /api/admin/users/:id). */
export async function changeUserRole(
  id: string,
  role: UserRole,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (response.ok) return { ok: true };
    const json = (await response.json().catch(() => ({}))) as Answer;
    return { ok: false, error: failure(response.status, json).error };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}

/** Sets a new password and unlocks the account (PUT /api/admin/users/:id/password). */
export async function resetUserPassword(
  id: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(`/api/admin/users/${id}/password`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (response.ok) return { ok: true };
    const json = (await response.json().catch(() => ({}))) as Answer;
    return { ok: false, error: failure(response.status, json).error };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}
