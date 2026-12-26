"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signUp, signUpFirstAdmin } from "@/lib/auth/auth-client";
import { fieldErrors, PASSWORD_RULES, SignUpSchema, type SignUpInput } from "@/lib/auth/schemas";
import { routes } from "@/lib/routes";

import { FormField, PasswordChecklist, PasswordField } from "./form-field";

type Field = keyof SignUpInput;

/**
 * Sign-up form. Each field is checked when it loses focus and again on submit,
 * with the same rules the server will use; after that first check the email
 * shows live whether its format is right. The password ticks off its rules as
 * it is typed, and a second entry confirms it: that one must be typed, not
 * pasted or dropped in, and neither password can be copied out. On success:
 * `redirectTo`. The `admin` variant creates the first admin of a new installation.
 */
export function SignUpForm({
  redirectTo,
  variant = "student",
}: {
  redirectTo: string;
  variant?: "student" | "admin";
}) {
  const router = useRouter();
  const [values, setValues] = useState<SignUpInput>({
    name: "",
    email: "",
    password: "",
  });
  const [confirm, setConfirm] = useState("");
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [pasteBlocked, setPasteBlocked] = useState(false);
  const [emailChecked, setEmailChecked] = useState(false);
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
    if (field === "email") setEmailChecked(true);
    const result = SignUpSchema.shape[field].safeParse(values[field]);
    setErrors((current) => ({
      ...current,
      [field]: result.success ? undefined : result.error.issues[0]?.message,
    }));
  };

  // Live email format, once the field has been checked on blur.
  const emailOk = SignUpSchema.shape.email.safeParse(values.email).success;
  const emailLive = emailChecked && values.email && !errors.email && !emailOk
    ? "Format email belum benar, contoh: nama@email.com"
    : undefined;
  const passwordOk = PASSWORD_RULES.every((rule) => rule.test(values.password));
  const confirmMatches = confirm !== "" && confirm === values.password;
  const confirmLive = confirm && !confirmMatches && confirm.length >= values.password.length
    ? "Kata sandi belum cocok"
    : undefined;

  /** The repeat must come from memory: refuse paste and drop, and say why. */
  const refuseInsert = (event: React.SyntheticEvent) => {
    event.preventDefault();
    setPasteBlocked(true);
  };
  /** Passwords never leave their field through the clipboard. */
  const refuseCopy = (event: React.ClipboardEvent) => event.preventDefault();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const parsed = SignUpSchema.safeParse(values);
    const mismatch = !confirm
      ? "Ulangi kata sandi di sini"
      : confirm !== values.password
        ? "Kata sandi belum cocok"
        : null;
    setConfirmError(mismatch);
    if (!parsed.success || mismatch) {
      const found = parsed.success ? {} : fieldErrors<Field>(parsed.error);
      setErrors(found);
      setEmailChecked(true);
      // Send focus to the first field that needs fixing.
      const first = (["name", "email", "password"] as const).find((f) => found[f]) ?? "confirm";
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    startTransition(async () => {
      const result = await (variant === "admin" ? signUpFirstAdmin : signUp)(parsed.data);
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
        error={errors.email ?? emailLive}
        success={emailChecked && emailOk ? "Format email benar" : undefined}
      />
      <PasswordField
        label="Kata sandi"
        name="password"
        autoComplete="new-password"
        value={values.password}
        onChange={update("password")}
        onBlur={check("password")}
        onCopy={refuseCopy}
        onCut={refuseCopy}
        error={errors.password && values.password === "" ? errors.password : undefined}
        invalid={Boolean(errors.password)}
        feedback={<PasswordChecklist rules={PASSWORD_RULES} value={values.password} />}
      />
      <PasswordField
        label="Ulangi kata sandi"
        name="confirm"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => {
          setConfirm(event.target.value);
          if (confirmError) setConfirmError(null);
          if (pasteBlocked) setPasteBlocked(false);
        }}
        onPaste={refuseInsert}
        onDrop={refuseInsert}
        onCopy={refuseCopy}
        onCut={refuseCopy}
        hint="Ketik ulang kata sandimu, tidak bisa ditempel."
        error={pasteBlocked ? "Kata sandi harus diketik ulang, tidak bisa ditempel." : (confirmError ?? confirmLive)}
        success={confirmMatches && passwordOk ? "Kata sandi cocok dan sesuai" : confirmMatches ? "Kata sandi cocok" : undefined}
      />

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" disabled={pending} className="mt-2 h-11 text-base">
        {pending && <Loader2 aria-hidden className="animate-spin" />}
        {pending ? "Membuat akun…" : variant === "admin" ? "Buat akun admin" : "Daftar"}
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
