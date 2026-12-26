import { CalendarClock, CheckCircle2, PlayCircle } from "lucide-react";
import Link from "next/link";

import { LEVEL_STYLE, LevelBadge } from "@/components/course/level-badge";
import { SubjectArt } from "@/components/course/subject-art";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { MyCourse } from "@/lib/learning/my-courses";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { NextLivePanel } from "./next-live";
import { ProgressBar } from "./progress-bar";

const purchasedFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const action = "h-11 w-full text-base sm:w-fit";

/**
 * One owned course. Classes meet live in the site's room, on Zoom or on Google
 * Meet, so the card leads with the next session and its join link, then the
 * latest recording to watch again.
 */
export function MyCourseCard({
  item,
  wide = false,
}: {
  item: MyCourse;
  /** Alone on its shelf: takes the full row, with its content in two columns. */
  wide?: boolean;
}) {
  const { course, completedLessons, isNew, nextLive, latestRecording, recordingCount, certificate } = item;
  const total = course.lessonCount;
  const done = total > 0 && completedLessons >= total;

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl border-2 border-foreground bg-card",
        isNew && "shadow-sticker",
      )}
    >
      <div className={cn("flex items-stretch border-b-2 border-foreground", LEVEL_STYLE[course.level].tint)}>
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={course.level} />
            <span className="font-display font-semibold">{course.subject}</span>
            {done && (
              <Badge variant="success">
                <CheckCircle2 aria-hidden />
                Selesai
              </Badge>
            )}
            {isNew && <Badge>Baru dibeli</Badge>}
          </div>
          <h3 className="text-xl leading-snug font-semibold text-balance sm:text-2xl">{course.title}</h3>
        </div>
        <SubjectArt
          subject={course.subject}
          level={course.level}
          className={cn("hidden w-40 shrink-0 self-center p-3 sm:block", LEVEL_STYLE[course.level].ink)}
        />
      </div>

      <div className={cn("flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5", wide && "lg:grid lg:grid-cols-2 lg:gap-x-12 lg:p-6")}>
        {nextLive ? (
          <NextLivePanel live={nextLive} courseTitle={course.title} className="sm:flex-col sm:items-start" />
        ) : (
          !done && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0" />
              Jadwal live berikutnya belum diumumkan.
            </p>
          )
        )}

        <div className="flex flex-col gap-2">
          <p className="flex items-start gap-2 text-sm">
            <PlayCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {latestRecording ? (
              <span className="min-w-0">
                <span className="text-muted-foreground">Rekaman pertemuan terbaru:</span>{" "}
                <span className="font-medium">
                  Pertemuan {latestRecording.orderIndex} · {latestRecording.title}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {recordingCount} rekaman tersedia
                </span>
              </span>
            ) : (
              <span className="text-muted-foreground">
                Rekaman pertemuan muncul di sini setelah sesi live selesai.
              </span>
            )}
          </p>
          <Link
            href={
              latestRecording
                ? routes.learnLesson(course.slug, latestRecording.orderIndex)
                : routes.learn(course.slug)
            }
            aria-label={`${latestRecording ? "Tonton rekaman" : "Lihat pertemuan"}: ${course.title}`}
            className={buttonVariants({
              variant: nextLive ? "outline" : "default",
              className: action,
            })}
          >
            {latestRecording ? "Tonton rekaman" : "Lihat pertemuan"}
          </Link>
        </div>

        {total > 0 && (
          <ProgressBar
            label={`Progres ${course.title}`}
            completed={completedLessons}
            total={total}
          />
        )}
        {certificate.quizCount > 0 && (
          <ProgressBar
            label={`Kuis lulus ${course.title}`}
            completed={certificate.passedQuizCount}
            total={certificate.quizCount}
            unit="kuis lulus"
          />
        )}
        {certificate.code ? (
          <Link
            href={routes.certificate(certificate.code)}
            aria-label={`Buka sertifikat: ${course.title}`}
            className={buttonVariants({ variant: "outline", className: action })}
          >
            Buka sertifikat
          </Link>
        ) : (
          certificate.quizCount > 0 && (
            <p className="text-sm">
              <span className="font-semibold">Sertifikat belum terbit.</span>{" "}
              <Link
                href={routes.learn(course.slug)}
                aria-label={`Lihat syarat sertifikat: ${course.title}`}
                className="-my-3 inline-block py-3 font-medium text-primary underline underline-offset-4"
              >
                Lihat yang belum
              </Link>
            </p>
          )
        )}

        <p className="mt-auto text-sm text-muted-foreground">
          {isNew ? "Baru saja dibeli" : `Dibeli ${purchasedFormat.format(item.purchasedAt)}`}
          {" · Rekaman bisa diputar ulang kapan saja"}
        </p>
      </div>
    </article>
  );
}
