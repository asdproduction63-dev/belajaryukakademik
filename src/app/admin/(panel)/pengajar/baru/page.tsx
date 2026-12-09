import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { TeacherForm } from "@/components/admin/teacher-form";
import { requireAdmin } from "@/lib/admin/guard";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Tambah pengajar · Panel admin" };

export default async function NewTeacherPage() {
  await connection();
  if (!(await requireAdmin(routes.adminTeacherNew))) return <AdminForbidden />;

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Link
        href={routes.adminTeachers}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua pengajar
      </Link>
      <h1 className="text-3xl leading-tight font-bold">Tambah pengajar</h1>
      <TeacherForm />
    </div>
  );
}
