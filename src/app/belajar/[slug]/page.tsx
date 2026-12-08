import { ArrowLeft, ChevronRight, RotateCcw } from "lucide-react";
import { LevelBadge } from "@/components/course/level-badge";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { ClassroomLessonList } from "@/components/learning/classroom-lesson-list";
import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { ProgressBar } from "@/components/learning/progress-bar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { getClassroom } from "@/lib/learning/classroom";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Ruang Belajar",
  robots: { index: false },
};

/**
 * Classroom home of an owned course (PRD feature 12): overall progress, where
 * to pick up, and every lesson. Anyone else sees the locked view.
 */
export default async function ClassroomPage({
  params,
}: PageProps<"/belajar/[slug]">) {
  await connection();
  const { slug } = await params;
  const user = await getSessionUser();
  const classroom = user ? await getClassroom(user.id, slug) : null;
  if (!classroom) {
    return (
      <ClassroomLockedScreen
        slug={slug}
        signedIn={user !== null}
        returnTo={routes.learn(slug)}
      />
    );
  }

  const { course, lessons, completedLessons, nextLesson } = classroom;
  const total = lessons.length;
  const finished = total > 0 && completedLessons >= total;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">
      <Link
        href={routes.myCourses}
        className="mt-2 inline-flex min-h-11 max-w-full items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Kelas Saya
      </Link>

      <header className="mt-2 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          <LevelBadge level={course.level} />
          <Badge variant="secondary">{course.subject}</Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance">
          {course.title}
        </h1>
        {total > 0 && (
          <ProgressBar
            label={`Progres ${course.title}`}
            completed={completedLessons}
            total={total}
          />
        )}
      </header>

      {total === 0 ? (
        <p className="mt-6 rounded-lg border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
          Materi kelas ini sedang disiapkan pengajar. Kamu akan bisa mulai
          belajar begitu pertemuan pertama terbit.
        </p>
      ) : (
        <>
          <section
            aria-label={finished ? "Kelas selesai" : "Lanjutkan belajar"}
            className="mt-6 flex flex-col gap-3 rounded-2xl bg-muted/60 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            {finished || !nextLesson ? (
              <>
                <div>
                  <p className="font-semibold">Semua pertemuan sudah selesai</p>
                  <p className="text-sm text-muted-foreground">
                    Materi tetap bisa kamu buka lagi kapan saja.
                  </p>
                </div>
                <Link
                  href={routes.learnLesson(course.slug, 1)}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 sm:h-9 sm:px-5",
                  })}
                >
                  <RotateCcw aria-hidden />
                  Ulangi dari awal
                </Link>
              </>
            ) : (
              <>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">
                    {completedLessons > 0 ? "Lanjutkan" : "Mulai dari"}{" "}
                    pertemuan {nextLesson.orderIndex}
                  </p>
                  <p className="font-semibold text-balance">
                    {nextLesson.title}
                  </p>
                </div>
                <Link
                  href={routes.learnLesson(course.slug, nextLesson.orderIndex)}
                  className={buttonVariants({
                    className: "h-11 shrink-0 text-base sm:h-9 sm:px-5 sm:text-sm",
                  })}
                >
                  {completedLessons > 0 ? "Lanjut belajar" : "Mulai belajar"}
                  <ChevronRight aria-hidden />
                </Link>
              </>
            )}
          </section>

          <section aria-labelledby="lessons-heading" className="mt-8">
            <h2 id="lessons-heading" className="text-lg font-semibold">
              Daftar pertemuan
            </h2>
            <ClassroomLessonList
              slug={course.slug}
              lessons={lessons}
              nextOrder={nextLesson?.orderIndex}
              className="mt-3"
            />
          </section>
        </>
      )}
    </main>
  );
}
