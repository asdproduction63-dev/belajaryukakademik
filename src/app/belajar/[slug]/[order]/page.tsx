import {
  CalendarClock,
  PlayCircle,
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { LessonPlayer } from "@/components/course/lesson-player";
import { ClassroomLessonList } from "@/components/learning/classroom-lesson-list";
import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { LessonDoneButton } from "@/components/learning/lesson-done-button";
import { LessonQuizCard } from "@/components/learning/lesson-quiz-card";
import { NextLivePanel } from "@/components/learning/next-live";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import {
  getClassroom,
  getClassroomLesson,
  type ClassroomLesson,
} from "@/lib/learning/classroom";
import { formatSchedule } from "@/lib/meetings";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Ruang Belajar",
  robots: { index: false },
};

/**
 * One lesson in the classroom: its video and/or text material, the way to the
 * neighbouring lessons, and the full lesson list. Anyone else sees the locked
 * view, never the material.
 */
export default async function ClassroomLessonPage({
  params,
}: PageProps<"/belajar/[slug]/[order]">) {
  await connection();
  const { slug, order } = await params;
  const user = await getSessionUser();
  const orderIndex = Number(order);
  const owned = user ? await getClassroom(user.id, slug) : null;
  if (!user || !owned) {
    return (
      <ClassroomLockedScreen
        slug={slug}
        signedIn={user !== null}
        returnTo={`/belajar/${slug}/${order}`}
      />
    );
  }

  const view = Number.isInteger(orderIndex)
    ? await getClassroomLesson(user.id, owned, orderIndex)
    : null;
  if (!view) notFound();

  const { classroom, lesson, material, prev, next } = view;
  const { course, lessons, nextLesson, nextLive } = classroom;
  const quiz = classroom.quizzes.find((item) => item.lessonId === lesson.id);
  const { certificate } = classroom;
  const liveHere = nextLive?.orderIndex === lesson.orderIndex ? nextLive : null;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">
      <Link
        href={routes.learn(course.slug)}
        className="mt-2 inline-flex min-h-11 max-w-full items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        <span className="line-clamp-1">{course.title}</span>
      </Link>

      <header className="mt-2 flex flex-col gap-1.5">
        <p className="text-sm text-muted-foreground">
          Pertemuan {lesson.orderIndex} dari {lessons.length}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance">
          {lesson.title}
        </h1>
      </header>

      <article className="mt-5 flex flex-col gap-5">
        {liveHere && <NextLivePanel live={liveHere} courseTitle={course.title} className="p-4" />}
        {material.videoUrl ? (
          <section aria-label="Rekaman pertemuan" className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <PlayCircle aria-hidden className="size-4 text-violet" />
              Rekaman pertemuan
            </p>
            <LessonPlayer lesson={material} />
          </section>
        ) : lesson.startsAt !== null ? (
          <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
            <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0" />
            Sesi live {formatSchedule(lesson.startsAt)}. Rekamannya muncul di sini setelah sesi selesai.
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText aria-hidden className="size-4" />
            Pertemuan ini berupa materi bacaan.
          </p>
        )}

        {material.content ? (
          <section aria-labelledby="material-heading">
            <h2 id="material-heading" className="text-lg font-semibold">
              {material.videoUrl ? "Catatan materi" : "Materi"}
            </h2>
            <div className="mt-2 max-w-prose leading-relaxed whitespace-pre-line">
              {material.content}
            </div>
          </section>
        ) : (
          !material.videoUrl && lesson.startsAt === null && (
            <p className="rounded-lg border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
              Materi pertemuan ini sedang disiapkan pengajar.
            </p>
          )
        )}

        {quiz && <LessonQuizCard slug={course.slug} quiz={quiz} />}

        <LessonDoneButton
          // A new lesson starts from its own saved state, not the last one's.
          key={lesson.orderIndex}
          slug={course.slug}
          order={lesson.orderIndex}
          initialDone={lesson.done}
        />
        {certificate.code && (
          <p className="rounded-2xl border-2 border-foreground/10 bg-paper p-4 text-sm">
            <strong>Sertifikatmu sudah terbit.</strong>{" "}
            <Link
              href={routes.certificate(certificate.code)}
              className="font-semibold text-primary underline underline-offset-4"
            >
              Buka sertifikat
            </Link>
          </p>
        )}

        <nav
          aria-label="Pertemuan lain"
          className="grid grid-cols-2 gap-3 border-t pt-5"
        >
          {prev ? (
            <LessonNavLink slug={course.slug} lesson={prev} direction="prev" />
          ) : (
            <span />
          )}
          {next ? (
            <LessonNavLink slug={course.slug} lesson={next} direction="next" />
          ) : (
            <Link
              href={routes.learn(course.slug)}
              className={buttonVariants({
                variant: "outline",
                className: "h-auto min-h-11 justify-end text-right",
              })}
            >
              Kembali ke ruang belajar
            </Link>
          )}
        </nav>
      </article>

      {/* Folded: on a phone the full list would push the lesson far up. */}
      <details className="group mt-8 rounded-2xl border-2 border-foreground/10 open:ring-0">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 font-semibold hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none group-open:px-0 group-open:hover:bg-transparent [&::-webkit-details-marker]:hidden">
          <span>
            Semua pertemuan
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              {lessons.filter((item) => item.done).length} dari {lessons.length}{" "}
              selesai
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <ClassroomLessonList
          slug={course.slug}
          lessons={lessons}
          quizzes={classroom.quizzes}
          nextOrder={nextLesson?.orderIndex}
          currentOrder={lesson.orderIndex}
          className="mt-1"
        />
      </details>
    </main>
  );
}

function LessonNavLink({
  slug,
  lesson,
  direction,
}: {
  slug: string;
  lesson: ClassroomLesson;
  direction: "prev" | "next";
}) {
  const isNext = direction === "next";
  const Icon = isNext ? ChevronRight : ChevronLeft;
  return (
    <Link
      href={routes.learnLesson(slug, lesson.orderIndex)}
      className={buttonVariants({
        variant: isNext ? "default" : "outline",
        className: `h-auto min-h-11 min-w-0 gap-2 py-2 whitespace-normal ${
          isNext ? "col-start-2 justify-end text-right" : "justify-start text-left"
        }`,
      })}
    >
      {!isNext && <Icon aria-hidden className="shrink-0" />}
      <span className="flex min-w-0 flex-col">
        <span className="text-xs font-normal opacity-80">
          {isNext ? "Berikutnya" : "Sebelumnya"}
        </span>
        <span className="line-clamp-2">{lesson.title}</span>
      </span>
      {isNext &&<Icon aria-hidden className="shrink-0" />}
    </Link>
  );
}
