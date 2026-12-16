"use client";

import { CircleCheck, Loader2 } from "lucide-react";
import { useState } from "react";

import { PasswordChecklist, PasswordField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/auth-client";
import { PASSWORD_RULES } from "@/lib/auth/schemas";

type Field = "current" | "next" | "confirm";

/** The one action of a teacher account: change its own password. */
export function ChangePasswordForm() {
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  function update(field: Field) {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
      setError(null);
      setDone(false);
    };
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Partial<Record<Field, string>> = {};
    if (!values.current) found.current = "Kata sandi sekarang wajib diisi.";
    if (!PASSWORD_RULES.every((rule) => rule.test(values.next))) {
      found.next = "Kata sandi baru minimal 8 karakter, memuat huruf dan angka.";
    }
    if (values.confirm !== values.next) {
      found.confirm = "Ulangi kata sandi baru dengan sama.";
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setError(null);
      setDone(false);
      return;
    }

    setPending(true);
    setError(null);
    setDone(false);
    try {
      const { error: failure } = await authClient.changePassword({
        currentPassword: values.current,
        newPassword: values.next,
        revokeOtherSessions: true,
      });
      if (!failure) {
        setValues({ current: "", next: "", confirm: "" });
        setErrors({});
        setDone(true);
        return;
      }
      if (failure.code === "INVALID_PASSWORD") {
        setErrors({ current: "Kata sandi sekarang salah." });
      } else if (failure.code === "PASSWORD_TOO_SHORT") {
        setErrors({ next: "Kata sandi baru minimal 8 karakter." });
      } else if (failure.code === "PASSWORD_TOO_LONG") {
        setErrors({ next: "Kata sandi baru maksimal 72 karakter." });
      } else if (failure.status === 429) {
        setError("Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.");
      } else {
        setError("Kata sandi gagal diubah. Coba lagi sebentar lagi.");
      }
    } catch {
      setError("Tidak bisa terhubung. Periksa internetmu lalu coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-4">
      <PasswordField
        label="Kata sandi sekarang"
        name="current-password"
        value={values.current}
        onChange={update("current")}
        autoComplete="current-password"
        error={errors.current}
      />
      <PasswordField
        label="Kata sandi baru"
        name="new-password"
        value={values.next}
        onChange={update("next")}
        autoComplete="new-password"
        error={errors.next}
        feedback={<PasswordChecklist rules={PASSWORD_RULES} value={values.next} />}
      />
      <PasswordField
        label="Ulangi kata sandi baru"
        name="confirm-password"
        value={values.confirm}
        onChange={update("confirm")}
        autoComplete="new-password"
        error={errors.confirm}
      />

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="flex items-center gap-1.5 text-sm text-success">
          <CircleCheck aria-hidden className="size-4 shrink-0" />
          Kata sandi sudah diperbarui.
        </p>
      )}

      <Button type="submit" className="h-11 sm:w-fit" disabled={pending}>
        {pending && <Loader2 aria-hidden className="animate-spin" />}
        Simpan kata sandi
      </Button>
    </form>
  );
}
