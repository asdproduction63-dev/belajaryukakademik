import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { CourseForm } from "@/components/admin/course-form";
import { requireAdmin } from "@/lib/admin/guard";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Tambah kelas — Panel admin" };

/** New course form; the course starts hidden until "Tampilkan di katalog". */
export default async function NewCoursePage() {
  await connection();
  if (!(await requireAdmin(routes.adminCourseNew))) return <AdminForbidden />;

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Link
        href={routes.adminCourses}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua kelas
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">Tambah kelas</h1>
      <CourseForm />
    </div>
  );
}
