import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { QuizEditor } from "@/components/admin/quiz-editor";
import { requireAdmin } from "@/lib/admin/guard";
import { findAdminQuiz } from "@/lib/admin/quiz-repository";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Kelola kuis · Panel admin" };

/** The quiz of one lesson: settings and questions (PRD features 13-15). */
export default async function AdminQuizPage({
  params,
}: PageProps<"/admin/kelas/[id]/materi/[lessonId]/kuis">) {
  await connection();
  const { id, lessonId } = await params;
  if (!(await requireAdmin(routes.adminLessonQuiz(id, lessonId)))) return <AdminForbidden />;
  const view = await findAdminQuiz(id, lessonId);
  if (!view) notFound();

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Link
        href={routes.adminCourseLessons(id)}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua pertemuan
      </Link>
      <header>
        <h1 className="text-3xl leading-tight font-bold">Kelola kuis</h1>
        <p className="mt-1 text-sm text-balance text-muted-foreground">
          Pertemuan {view.lesson.orderIndex}: {view.lesson.title}
        </p>
      </header>
      <QuizEditor
        courseId={id}
        lesson={view.lesson}
        initial={view.quiz}
        otherSample={view.otherSample}
      />
    </div>
  );
}
