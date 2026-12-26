import { ListOrdered, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { PublishToggle } from "@/components/admin/publish-toggle";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/guard";
import { listAdminCourses } from "@/lib/admin/courses-repository";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelas & materi · Panel admin" };

/** Every course, shown or hidden, with its catalog switch and links to edit it. */
export default async function AdminCoursesPage() {
  await connection();
  if (!(await requireAdmin(routes.adminCourses))) return <AdminForbidden />;

  const courses = await listAdminCourses();
  const shown = courses.filter((course) => course.isPublished).length;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold leading-tight">Kelas & materi</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {courses.length} kelas · {shown} tayang, {courses.length - shown}{" "}
            disembunyikan
          </p>
        </div>
        <Link
          href={routes.adminCourseNew}
          className={buttonVariants({ className: "h-11 w-full sm:h-9 sm:w-auto" })}
        >
          <Plus aria-hidden />
          Tambah kelas
        </Link>
      </header>

      <ul className="divide-y rounded-2xl border-2 border-foreground/15 bg-card">
        {courses.map((course) => (
          <li
            key={course.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <p className="leading-snug font-medium text-balance">{course.title}</p>
              <p className="text-xs text-muted-foreground">
                {course.level} · {course.subject} ·{" "}
                {course.lessonCount > 0 ? (
                  `${course.lessonCount} pertemuan`
                ) : (
                  <span className="font-medium text-amber-700 dark:text-amber-500">
                    belum ada pertemuan
                  </span>
                )}{" "}
                ·{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {course.price === 0 ? "Gratis" : formatRupiah(course.price)}
                </span>
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-start justify-between gap-x-4 gap-y-2 sm:flex-nowrap sm:items-center">
              <PublishToggle
                courseId={course.id}
                courseTitle={course.title}
                initial={course.isPublished}
              />
              <div className="flex gap-1">
                <Link
                  href={routes.adminCourseLessons(course.id)}
                  aria-label={`Pertemuan: ${course.title}`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 sm:h-8")}
                >
                  <ListOrdered aria-hidden />
                  Pertemuan
                </Link>
                <Link
                  href={routes.adminCourseEdit(course.id)}
                  aria-label={`Ubah: ${course.title}`}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 sm:h-8")}
                >
                  <Pencil aria-hidden />
                  Ubah
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
