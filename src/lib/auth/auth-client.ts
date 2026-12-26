import { createAuthClient } from "better-auth/react";

import type { SignUpInput } from "./schemas";

/** Browser side of Better Auth; same origin, so no base URL is needed. */
export const authClient = createAuthClient();

export type SignUpResult =
  | { ok: true }
  | { ok: false; field?: keyof SignUpInput; error: string };

const FIELDS = ["name", "email", "password"] as const;

/**
 * Registers with email and password and signs in (POST /api/auth/sign-up/email).
 * Better Auth's error codes become the messages the form shows.
 */
export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  try {
    const { error } = await authClient.signUp.email({
      name: input.name,
      email: input.email,
      password: input.password,
    });
    if (!error) return { ok: true };

    const body = error as { code?: string; message?: string; field?: unknown; status?: number };
    switch (body.code) {
      case "USER_ALREADY_EXISTS":
      case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
        return {
          ok: false,
          field: "email",
          error: "Email ini sudah terdaftar. Masuk dengan email ini, atau pakai email lain.",
        };
      case "INVALID_EMAIL":
        return { ok: false, field: "email", error: "Format email belum benar, contoh: nama@email.com" };
      case "PASSWORD_TOO_SHORT":
        return { ok: false, field: "password", error: "Kata sandi minimal 8 karakter" };
      case "PASSWORD_TOO_LONG":
        return { ok: false, field: "password", error: "Kata sandi maksimal 72 karakter" };
      case "VALIDATION_FAILED": {
        const field = FIELDS.find((name) => name === body.field);
        return { ok: false, field, error: body.message ?? "Data pendaftaran belum benar." };
      }
    }
    if (body.status === 429) {
      return { ok: false, error: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi." };
    }
    return { ok: false, error: "Pendaftaran gagal. Coba lagi sebentar lagi." };
  } catch {
    return { ok: false, error: "Tidak bisa terhubung. Periksa internetmu lalu coba lagi." };
  }
}

/** Creates the first admin of a new installation (POST /api/admin-pertama), then signs in. */
export async function signUpFirstAdmin(input: SignUpInput): Promise<SignUpResult> {
  try {
    const response = await fetch("/api/admin-pertama", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      const body: { error?: string } = await response.json().catch(() => ({}));
      return { ok: false, error: body.error ?? "Gagal membuat akun. Coba lagi sebentar lagi." };
    }
    const { error } = await authClient.signIn.email({ email: input.email, password: input.password });
    if (error) return { ok: false, error: "Akun admin sudah dibuat. Muat ulang halaman lalu masuk." };
    return { ok: true };
  } catch {
    return { ok: false, error: "Tidak bisa terhubung. Periksa internetmu lalu coba lagi." };
  }
}
