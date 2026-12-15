"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signUp } from "@/lib/auth/auth-client";
import { fieldErrors, SignUpSchema, type SignUpInput } from "@/lib/auth/schemas";
import { routes } from "@/lib/routes";

import { FormField, PasswordField } from "./form-field";

type Field = keyof SignUpInput;

/**
 * Sign-up form. Each field is checked when it loses focus and again on submit,
 * with the same rules the server will use. On success it goes to `redirectTo`.
 */
export function SignUpForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [values, setValues] = useState<SignUpInput>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const update = (field: Field) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    // Clear a shown error as soon as the user starts fixing it.
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const check = (field: Field) => () => {
    if (!values[field]) return; // Untouched fields are judged on submit.
    const result = SignUpSchema.shape[field].safeParse(values[field]);
    setErrors((current) => ({
      ...current,
      [field]: result.success ? undefined : result.error.issues[0]?.message,
    }));
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const parsed = SignUpSchema.safeParse(values);
    if (!parsed.success) {
      const found = fieldErrors<Field>(parsed.error);
      setErrors(found);
      // Send focus to the first field that needs fixing.
      const first = (["name", "email", "password"] as const).find((f) => found[f]);
      if (first) event.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    startTransition(async () => {
      const result = await signUp(parsed.data);
      if (!result.ok) {
        if (result.field) setErrors({ [result.field]: result.error });
        else setFormError(result.error);
        return;
      }
      router.push(redirectTo);
      router.refresh(); // The header and pages read the new session.
    });
  };

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-4">
      <FormField
        label="Nama lengkap"
        name="name"
        autoComplete="name"
        value={values.name}
        onChange={update("name")}
        onBlur={check("name")}
        error={errors.name}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={values.email}
        onChange={update("email")}
        onBlur={check("email")}
        error={errors.email}
      />
      <PasswordField
        label="Kata sandi"
        name="password"
        autoComplete="new-password"
        value={values.password}
        onChange={update("password")}
        onBlur={check("password")}
        error={errors.password}
        hint="Minimal 8 karakter, berisi huruf dan angka."
      />

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-2 h-11 text-base">
        {pending && <Loader2 aria-hidden className="animate-spin" />}
        {pending ? "Membuat akun…" : "Daftar"}
      </Button>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Dengan mendaftar, kamu menyetujui{" "}
        <Link href={routes.terms} target="_blank" className="font-semibold text-primary underline underline-offset-4">
          Syarat & Ketentuan
        </Link>{" "}
        dan{" "}
        <Link href={routes.privacy} target="_blank" className="font-semibold text-primary underline underline-offset-4">
          Kebijakan Privasi
        </Link>
        .
      </p>
    </form>
  );
}
