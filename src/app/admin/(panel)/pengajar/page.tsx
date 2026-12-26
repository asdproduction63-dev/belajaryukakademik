import { ExternalLink, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { TeacherDeleteButton } from "@/components/admin/teacher-delete-button";
import { TeacherAvatar } from "@/components/teachers/teacher-avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/guard";
import { listAdminTeachers } from "@/lib/admin/teachers-repository";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pengajar · Panel admin" };

/** Every teacher profile, shown or hidden, with links to edit or remove it. */
export default async function AdminTeachersPage() {
  await connection();
  if (!(await requireAdmin(routes.adminTeachers))) return <AdminForbidden />;

  const teachers = await listAdminTeachers();
  const shown = teachers.filter((teacher) => teacher.isPublished).length;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl leading-tight font-bold">Pengajar</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {teachers.length} profil · {shown} tampil di{" "}
            <Link href={routes.teachers} className="text-primary underline-offset-4 hover:underline">
              halaman Pengajar
              <ExternalLink aria-hidden className="ml-0.5 inline size-3.5 align-[-2px]" />
            </Link>
          </p>
        </div>
        <Link
          href={routes.adminTeacherNew}
          className={buttonVariants({ className: "h-11 w-full sm:h-9 sm:w-auto" })}
        >
          <Plus aria-hidden />
          Tambah pengajar
        </Link>
      </header>

      {teachers.length === 0 ? (
        <section className="rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
          <h2 className="font-semibold">Belum ada profil pengajar</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Halaman Pengajar menampilkan pesan &quot;segera hadir&quot; sampai ada profil
            yang ditampilkan.
          </p>
        </section>
      ) : (
        <ul className="divide-y rounded-2xl border-2 border-foreground/15 bg-card">
          {teachers.map((teacher) => (
            <li
              key={teacher.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <TeacherAvatar teacher={teacher} className="size-12 text-base" />
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-2 leading-snug font-medium">
                    {teacher.name}
                    {teacher.isPublished ? (
                      <Badge variant="success">Tampil</Badge>
                    ) : (
                      <Badge variant="outline">Disembunyikan</Badge>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {teacher.subjects.join(", ")} · {teacher.levels.join(", ")} · urutan{" "}
                    {teacher.sortOrder}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-start justify-end gap-1">
                <Link
                  href={routes.adminTeacherEdit(teacher.id)}
                  aria-label={`Ubah: ${teacher.name}`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 sm:h-8")}
                >
                  <Pencil aria-hidden />
                  Ubah
                </Link>
                <TeacherDeleteButton teacherId={teacher.id} name={teacher.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
