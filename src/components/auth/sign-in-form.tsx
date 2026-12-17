"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { MAX_SIGN_IN_ATTEMPTS } from "@/lib/auth/password";
import { signIn, WRONG_CREDENTIALS } from "@/lib/auth/sign-in";
import {
  fieldErrors,
  SignInSchema,
  type SignInInput,
} from "@/lib/auth/schemas";
import { isPlaceholder, LEGAL } from "@/lib/legal";

import { FormField, PasswordField } from "./form-field";

type Field = keyof SignInInput;

/**
 * Sign-in form. The email format is checked live once the field is left. A
 * wrong email or password gets one message for both, with both fields marked,
 * so the form never tells whether an email has an account. On success: `redirectTo`.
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
  /** The last attempt was refused: mark both fields until one is changed. */
  const [rejected, setRejected] = useState(false);
  const [locked, setLocked] = useState(false);
  const [emailChecked, setEmailChecked] = useState(false);
  const [pending, startTransition] = useTransition();

  const update =
    (field: Field) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      if (errors[field])
        setErrors((current) => ({ ...current, [field]: undefined }));
      if (formError) setFormError(null);
      if (rejected) setRejected(false);
      if (locked) setLocked(false);
    };

  const emailOk = SignInSchema.shape.email.safeParse(values.email).success;
  const emailLive =
    emailChecked && values.email && !emailOk ? "Format email belum benar, contoh: nama@email.com" : undefined;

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
        setRejected(result.error === WRONG_CREDENTIALS);
        setLocked(result.locked === true);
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
        onBlur={() => values.email && setEmailChecked(true)}
        error={errors.email ?? emailLive}
        invalid={rejected}
      />
      <PasswordField
        label="Kata sandi"
        name="password"
        autoComplete="current-password"
        value={values.password}
        onChange={update("password")}
        error={errors.password}
        invalid={rejected}
      />

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border-2 border-destructive/30 bg-destructive/8 p-3 text-sm text-destructive"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-semibold">{formError}</span>
            {rejected && (
              <span className="block text-foreground/80">
                Periksa lagi ejaan email dan kata sandimu. Huruf besar dan kecil pada kata sandi dibedakan. Setelah {MAX_SIGN_IN_ATTEMPTS} kali salah, akun dikunci dan hanya admin yang bisa membukanya.
              </span>
            )}
            {locked && (
              <span className="block text-foreground/80">
                Hubungi admin BelajarYuk
                {!isPlaceholder(LEGAL.contactEmail) && (
                  <>
                    {" "}di{" "}
                    <a href={`mailto:${LEGAL.contactEmail}`} className="font-medium underline underline-offset-4">
                      {LEGAL.contactEmail}
                    </a>
                  </>
                )}{" "}
                untuk konfirmasi dan mendapat kata sandi baru.
              </span>
            )}
          </p>
        </div>
      )}

      <Button type="submit" disabled={pending} className="mt-2 h-11 text-base">
        {pending && <Loader2 aria-hidden className="animate-spin" />}
        {pending ? "Masuk…" : "Masuk"}
      </Button>
    </form>
  );
}
