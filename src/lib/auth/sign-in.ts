import { authClient } from "./auth-client";
import { MAX_SIGN_IN_ATTEMPTS } from "./password";
import type { SignInInput } from "./schemas";

export type SignInResult = { ok: true } | { ok: false; error: string; locked?: boolean };

/** The one message for a wrong email or a wrong password. */
export const WRONG_CREDENTIALS = "Email atau kata sandi salah.";

/**
 * Signs in with email and password (POST /api/auth/sign-in/email). A wrong
 * email and a wrong password get the same message. With `adminOnly`, a
 * student account is signed out again and told it has no admin access.
 */
export async function signIn(
  input: SignInInput,
  { adminOnly = false }: { adminOnly?: boolean } = {},
): Promise<SignInResult> {
  try {
    const { data, error } = await authClient.signIn.email({
      email: input.email,
      password: input.password,
    });
    if (error) {
      if (error.status === 429) {
        return { ok: false, error: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi." };
      }
      if (error.code === "ACCOUNT_LOCKED") {
        return {
          ok: false,
          locked: true,
          error: `Akun ini terkunci karena kata sandi salah ${MAX_SIGN_IN_ATTEMPTS} kali.`,
        };
      }
      if (error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401) {
        return { ok: false, error: WRONG_CREDENTIALS };
      }
      return { ok: false, error: "Gagal masuk. Coba lagi sebentar lagi." };
    }
    const role = (data?.user as { role?: string } | undefined)?.role;
    if (adminOnly && role !== "admin") {
      await authClient.signOut();
      return { ok: false, error: "Akun ini tidak punya akses ke panel admin." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Tidak bisa terhubung. Periksa internetmu lalu coba lagi." };
  }
}

/** Ends this browser's session (POST /api/auth/sign-out). */
export async function signOut(): Promise<{ ok: boolean }> {
  try {
    const { error } = await authClient.signOut();
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}
