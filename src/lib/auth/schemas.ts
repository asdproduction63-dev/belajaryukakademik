import { z } from "zod";

/**
 * Sign-up and sign-in input, shared by the forms (instant feedback) and the
 * server (the check that counts). Messages are shown to the user as they are.
 */
export const SignUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 huruf")
    .max(80, "Nama maksimal 80 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi")
    .pipe(z.email("Format email belum benar, contoh: nama@email.com")),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .max(72, "Kata sandi maksimal 72 karakter")
    .regex(/[A-Za-z]/, "Kata sandi perlu memuat huruf")
    .regex(/[0-9]/, "Kata sandi perlu memuat angka"),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;

export const SignInSchema = z.object({
  email: SignUpSchema.shape.email,
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export type SignInInput = z.infer<typeof SignInSchema>;

/** First message per field, for showing under each input. */
export function fieldErrors<T extends string>(
  error: z.ZodError,
): Partial<Record<T, string>> {
  const out: Partial<Record<T, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as T | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
