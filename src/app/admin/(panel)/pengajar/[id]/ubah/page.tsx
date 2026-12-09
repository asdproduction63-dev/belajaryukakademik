import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { TeacherForm } from "@/components/admin/teacher-form";
import { requireAdmin } from "@/lib/admin/guard";
import { findAdminTeacher } from "@/lib/admin/teachers-repository";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Ubah pengajar · Panel admin" };

export default async function EditTeacherPage({
  params,
}: PageProps<"/admin/pengajar/[id]/ubah">) {
  await connection();
  const { id } = await params;
  if (!(await requireAdmin(routes.adminTeacherEdit(id)))) return <AdminForbidden />;

  const teacher = await findAdminTeacher(id);
  if (!teacher) notFound();

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Link
        href={routes.adminTeachers}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua pengajar
      </Link>
      <div>
        <h1 className="text-3xl leading-tight font-bold">Ubah pengajar</h1>
        <p className="mt-1 text-sm text-muted-foreground">{teacher.name}</p>
      </div>
      <TeacherForm
        teacherId={teacher.id}
        initial={{
          name: teacher.name,
          headline: teacher.headline,
          subjects: teacher.subjects,
          levels: teacher.levels,
          bio: teacher.bio,
          education: teacher.education ?? "",
          photoUrl: teacher.photoUrl ?? "",
          sortOrder: String(teacher.sortOrder),
          isPublished: teacher.isPublished,
        }}
      />
    </div>
  );
}
