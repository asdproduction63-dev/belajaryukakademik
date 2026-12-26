import { CalendarClock, PlayCircle } from "lucide-react";
import { LevelBadge } from "@/components/course/level-badge";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { CertificatePanel } from "@/components/learning/certificate-panel";
import { ClassroomLessonList } from "@/components/learning/classroom-lesson-list";
import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { NextLivePanel } from "@/components/learning/next-live";
import { ProgressBar } from "@/components/learning/progress-bar";
import { BandTitle, PageBand } from "@/components/page-band";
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
    <main className="flex-1">
      <PageBand level={course.level} back={{ href: routes.myCourses, label: "Kelas Saya" }}>
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={course.level} />
          <span className="font-display text-lg font-semibold">{course.subject}</span>
        </div>
        <BandTitle className="mt-3">{course.title}</BandTitle>
        {total > 0 && (
          <div className="mt-6 max-w-xl">
            <ProgressBar
              label={`Progres ${course.title}`}
              completed={completedLessons}
              total={total}
            />
          </div>
        )}
      </PageBand>
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:pt-10">

      {total === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
          Pertemuan kelas ini sedang dijadwalkan pengajar. Jadwal live dan
          rekamannya akan muncul di sini.
        </p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-12">
          <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:col-start-2 lg:row-start-1">
          <section aria-label="Live dan rekaman" className="flex flex-col gap-4">
            {nextLive ? (
              <NextLivePanel live={nextLive} courseTitle={course.title} className="p-4" />
            ) : (
              <p className="flex items-start gap-2 rounded-2xl bg-muted p-4 text-sm">
                <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0" />
                {finished
                  ? "Semua pertemuan sudah selesai. Rekamannya tetap bisa kamu putar ulang."
                  : "Jadwal live berikutnya belum diumumkan."}
              </p>
            )}
            <div className="flex flex-col gap-3 rounded-2xl border-2 border-foreground bg-paper p-4 sm:p-5">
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
                      className: "h-11 shrink-0 text-base",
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

          <CertificatePanel classroom={classroom} />
          </div>

          <section aria-labelledby="lessons-heading" className="min-w-0 lg:col-start-1 lg:row-start-1">
            <h2 id="lessons-heading" className="text-2xl font-bold">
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
        </div>
      )}
      </div>
    </main>
  );
}
