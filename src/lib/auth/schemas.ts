import { z } from "zod";

/**
 * Password rules, in the order they are shown: the sign-up checklist ticks
 * these off live, and the schema below enforces the same ones.
 */
export const PASSWORD_RULES = [
  { label: "Minimal 8 karakter", message: "Kata sandi minimal 8 karakter", test: (v: string) => v.length >= 8 },
  { label: "Memuat huruf", message: "Kata sandi perlu memuat huruf", test: (v: string) => /[A-Za-z]/.test(v) },
  { label: "Memuat angka", message: "Kata sandi perlu memuat angka", test: (v: string) => /[0-9]/.test(v) },
] as const;

const passwordSchema = PASSWORD_RULES.reduce(
  (schema, rule) => schema.refine(rule.test, rule.message),
  z.string().max(72, "Kata sandi maksimal 72 karakter"),
);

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
  password: passwordSchema,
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
