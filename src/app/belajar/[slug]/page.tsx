import { ArrowLeft, CalendarClock, PlayCircle } from "lucide-react";
import { LevelBadge } from "@/components/course/level-badge";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { CertificatePanel } from "@/components/learning/certificate-panel";
import { ClassroomLessonList } from "@/components/learning/classroom-lesson-list";
import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { NextLivePanel } from "@/components/learning/next-live";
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
 * Classroom home of an owned course (PRD feature 12): the next live session in
 * the site's room, on Zoom or on Google Meet, the latest recording, progress,
 * and every lesson. Anyone else sees the locked view.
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

  const { course, lessons, completedLessons, nextLesson, nextLive, latestRecording, recordingCount } = classroom;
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
          Pertemuan kelas ini sedang dijadwalkan pengajar. Jadwal live dan
          rekamannya akan muncul di sini.
        </p>
      ) : (
        <>
          <section aria-label="Live dan rekaman" className="mt-6 flex flex-col gap-3">
            {nextLive ? (
              <NextLivePanel live={nextLive} courseTitle={course.title} className="p-4" />
            ) : (
              <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
                <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0" />
                {finished
                  ? "Semua pertemuan sudah selesai. Rekamannya tetap bisa kamu putar ulang."
                  : "Jadwal live berikutnya belum diumumkan."}
              </p>
            )}
            <div className="flex flex-col gap-3 rounded-2xl border-2 border-foreground/10 bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
              {latestRecording ? (
                <>
                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">
                      Rekaman pertemuan terbaru · {recordingCount} rekaman tersedia
                    </p>
                    <p className="font-semibold text-balance">
                      Pertemuan {latestRecording.orderIndex} · {latestRecording.title}
                    </p>
                  </div>
                  <Link
                    href={routes.learnLesson(course.slug, latestRecording.orderIndex)}
                    className={buttonVariants({
                      variant: nextLive ? "outline" : "default",
                      className: "h-11 shrink-0 text-base sm:h-9 sm:px-5 sm:text-sm",
                    })}
                  >
                    <PlayCircle aria-hidden />
                    Tonton rekaman
                  </Link>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Rekaman pertemuan muncul di sini setelah sesi live selesai.
                </p>
              )}
            </div>
          </section>

          <div className="mt-6">
            <CertificatePanel classroom={classroom} />
          </div>

          <section aria-labelledby="lessons-heading" className="mt-8">
            <h2 id="lessons-heading" className="text-lg font-semibold">
              Daftar pertemuan
            </h2>
            <ClassroomLessonList
              slug={course.slug}
              lessons={lessons}
              quizzes={classroom.quizzes}
              nextOrder={nextLesson?.orderIndex}
              className="mt-3"
            />
          </section>
        </>
      )}
    </main>
  );
}
