import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { UserCreateForm } from "@/components/admin/user-create-form";
import { requireAdmin } from "@/lib/admin/guard";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Tambah akun · Panel admin" };

/**
 * Admin adds an account: mostly the teachers who teach, but any role can be
 * made here. The teacher signs in at /masuk and can only change the password.
 */
export default async function AdminUserNewPage() {
  await connection();
  if (!(await requireAdmin(routes.adminUserNew))) return <AdminForbidden />;

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Link
          href={routes.adminUsers}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline sm:min-h-0"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Pengguna
        </Link>
        <h1 className="mt-1 text-3xl leading-tight font-bold">Tambah akun</h1>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          Buat akun guru, murid, atau admin. Akun guru bisa masuk lewat halaman
          Masuk dan hanya bisa mengubah kata sandi di panel guru.
        </p>
      </header>

      <UserCreateForm />
    </div>
  );
}
