import { ArrowLeft, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { CourseTeachers } from "@/components/admin/course-teachers";
import { LessonManager } from "@/components/admin/lesson-manager";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/guard";
import { listQuizStatuses } from "@/lib/admin/quiz-repository";
import { findAdminCourse } from "@/lib/admin/courses-repository";
import { listAdminLessons } from "@/lib/admin/lessons-repository";
import { routes } from "@/lib/routes";
import { listCourseTeachers, listGuruAccounts } from "@/lib/teaching/repository";

export const metadata: Metadata = { title: "Pertemuan kelas · Panel admin" };

/** The lessons of one course: their order, videos, text, and free previews. */
export default async function AdminLessonsPage({
  params,
}: PageProps<"/admin/kelas/[id]/materi">) {
  await connection();
  const { id } = await params;
  if (!(await requireAdmin(routes.adminCourseLessons(id)))) return <AdminForbidden />;

  const course = await findAdminCourse(id);
  if (!course) notFound();
  const [rows, quizzes, teachers, gurus] = await Promise.all([
    listAdminLessons(course.id),
    listQuizStatuses(course.id),
    listCourseTeachers(course.id),
    listGuruAccounts(),
  ]);
  const lessons = rows.map((lesson) => ({
    ...lesson,
    // Seeded videos use a placeholder scheme; the editor expects https links.
    videoUrl: lesson.videoUrl.replace(/^mock:\/\/video\//, "https://video.contoh.test/"),
  }));

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Link
        href={routes.adminCourses}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua kelas
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold leading-tight">Pertemuan</h1>
          <p className="mt-1 text-sm text-balance text-muted-foreground">
            {course.title}
          </p>
        </div>
        <Link
          href={routes.adminCourseEdit(course.id)}
          className={buttonVariants({ variant: "outline", className: "h-11 sm:h-9" })}
        >
          <Pencil aria-hidden />
          Ubah info kelas
        </Link>
      </header>
      <LessonManager courseId={course.id} courseSlug={course.slug} initial={lessons} quizzes={quizzes} />
      <CourseTeachers courseId={course.id} initial={teachers} gurus={gurus} />
    </div>
  );
}
