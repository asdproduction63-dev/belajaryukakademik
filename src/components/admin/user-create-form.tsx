"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { FormField, PasswordChecklist, PasswordField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/db/schema";
import { createUserAccount } from "@/lib/admin/users-client";
import { ROLE_LABEL, ROLE_OPTIONS } from "@/lib/admin/users";
import { PASSWORD_RULES } from "@/lib/auth/schemas";
import { routes } from "@/lib/routes";

type Field = "name" | "email" | "password";

type Values = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

/**
 * The admin add-account form: name, email, an initial password, and the role.
 * On success it goes back to the account list, where the new row appears.
 */
export function UserCreateForm() {
  const router = useRouter();
  const roleId = useId();
  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    password: "",
    role: "guru",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const passwordOk = PASSWORD_RULES.every((rule) => rule.test(values.password));

  function update(field: Field) {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
      setError(null);
    };
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Partial<Record<Field, string>> = {};
    if (values.name.trim().length < 2) found.name = "Nama minimal 2 huruf.";
    if (!values.email.trim()) found.email = "Email wajib diisi.";
    if (!passwordOk) {
      found.password = "Kata sandi minimal 8 karakter, memuat huruf dan angka.";
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setError(null);
      return;
    }

    setPending(true);
    setError(null);
    const result = await createUserAccount({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
    });
    if (!result.ok) {
      setPending(false);
      if (result.field && result.field !== "role") {
        setErrors((current) => ({ ...current, [result.field as Field]: result.error }));
      } else {
        setError(result.error);
      }
      return;
    }
    router.push(routes.adminUsers);
  }

  return (
    <form onSubmit={submit} noValidate className="flex w-full max-w-xl flex-col gap-4">
      <FormField
        label="Nama"
        name="name"
        value={values.name}
        onChange={update("name")}
        autoComplete="off"
        error={errors.name}
        placeholder="Nama lengkap guru"
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        value={values.email}
        onChange={update("email")}
        autoComplete="off"
        error={errors.email}
        placeholder="nama@email.com"
      />
      <PasswordField
        label="Kata sandi awal"
        name="password"
        value={values.password}
        onChange={update("password")}
        autoComplete="new-password"
        error={errors.password}
        feedback={<PasswordChecklist rules={PASSWORD_RULES} value={values.password} />}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={roleId} className="text-sm font-medium">
          Peran
        </label>
        <select
          id={roleId}
          value={values.role}
          onChange={(event) => {
            setValues((current) => ({ ...current, role: event.target.value as UserRole }));
            setError(null);
          }}
          className="h-11 w-full rounded-lg border-2 border-input bg-paper px-3 text-base outline-none transition-colors hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 md:text-sm"
        >
          {ROLE_OPTIONS.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABEL[role]}
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">
          Guru memimpin sesi live kelas yang kamu tugaskan di halaman Pertemuan kelas itu. Isi kelas dan profilnya tetap diatur admin.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" className="h-11" disabled={pending}>
          {pending && <Loader2 aria-hidden className="animate-spin" />}
          Simpan akun
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={pending}
          onClick={() => router.push(routes.adminUsers)}
        >
          Batal
        </Button>
      </div>
    </form>
  );
}
