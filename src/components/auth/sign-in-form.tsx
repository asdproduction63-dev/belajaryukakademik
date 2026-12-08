"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth/sign-in";
import {
  fieldErrors,
  SignInSchema,
  type SignInInput,
} from "@/lib/auth/schemas";

import { FormField, PasswordField } from "./form-field";

type Field = keyof SignInInput;

/**
 * Sign-in form. A wrong email or password gets one message for both, so the
 * form never tells whether an email has an account. On success: `redirectTo`.
 * `admin` signs in to the admin panel, where only admin accounts get in.
 */
export function SignInForm({
  redirectTo,
  variant = "student",
}: {
  redirectTo: string;
  variant?: "student" | "admin";
}) {
  const router = useRouter();
  const [values, setValues] = useState<SignInInput>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const update =
    (field: Field) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      if (errors[field])
        setErrors((current) => ({ ...current, [field]: undefined }));
      if (formError) setFormError(null);
    };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const parsed = SignInSchema.safeParse(values);
    if (!parsed.success) {
      const found = fieldErrors<Field>(parsed.error);
      setErrors(found);
      const first = (["email", "password"] as const).find((f) => found[f]);
      if (first)
        event.currentTarget
          .querySelector<HTMLInputElement>(`[name="${first}"]`)
          ?.focus();
      return;
    }
    startTransition(async () => {
      const result = await signIn(parsed.data, {
        adminOnly: variant === "admin",
      });
      if (!result.ok) {
        setFormError(result.error);
        setValues((current) => ({ ...current, password: "" }));
        return;
      }
      router.push(redirectTo);
      router.refresh(); // The header and pages read the new session.
    });
  };

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-4">
      <FormField
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={values.email}
        onChange={update("email")}
        error={errors.email}
      />
      <PasswordField
        label="Kata sandi"
        name="password"
        autoComplete="current-password"
        value={values.password}
        onChange={update("password")}
        error={errors.password}
      />

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-2 h-11 text-base">
        {pending && <Loader2 aria-hidden className="animate-spin" />}
        {pending ? "Masuk…" : "Masuk"}
      </Button>
    </form>
  );
}
