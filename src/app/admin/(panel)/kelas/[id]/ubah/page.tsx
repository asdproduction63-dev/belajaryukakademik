import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { CourseForm } from "@/components/admin/course-form";
import { requireAdmin } from "@/lib/admin/guard";
import { findAdminCourse } from "@/lib/admin/courses-repository";
import { syllabusTopics } from "@/lib/courses/types";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Ubah kelas — Panel admin" };

/** Edit a course's info, price, and whether it shows in the catalog. */
export default async function EditCoursePage({
  params,
}: PageProps<"/admin/kelas/[id]/ubah">) {
  await connection();
  const { id } = await params;
  if (!(await requireAdmin(routes.adminCourseEdit(id)))) return <AdminForbidden />;

  const course = await findAdminCourse(id);
  if (!course) notFound();

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Link
        href={routes.adminCourses}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua kelas
      </Link>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ubah kelas</h1>
        <p className="mt-1 text-sm text-balance text-muted-foreground">
          {course.title}
        </p>
      </div>
      <CourseForm
        courseId={course.id}
        initial={{
          title: course.title,
          slug: course.slug,
          level: course.level,
          subject: course.subject,
          price: String(course.price),
          description: course.description,
          syllabus: syllabusTopics(course.syllabus).join("\n"),
          thumbnailUrl: course.thumbnailUrl ?? "",
          isPublished: course.isPublished,
        }}
      />
    </div>
  );
}
