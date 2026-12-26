import { CalendarClock, CheckCircle2, PlayCircle } from "lucide-react";
import Link from "next/link";

import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { LevelBadge } from "@/components/course/level-badge";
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

const action = "h-11 w-full text-base sm:h-9 sm:w-fit sm:px-4 sm:text-sm";

/**
 * One owned course. Classes meet live in the site's room, on Zoom or on Google
 * Meet, so the card leads with the next session and its join link, then the
 * latest recording to watch again.
 */
export function MyCourseCard({
  item,
  grouped = false,
}: {
  item: MyCourse;
  /** Sits under a subject heading inside a level section. */
  grouped?: boolean;
}) {
  const { course, completedLessons, isNew, nextLive, latestRecording, recordingCount, certificate } = item;
  const Title = grouped ? "h4" : "h3";
  const total = course.lessonCount;
  const done = total > 0 && completedLessons >= total;

  return (
    <article
      className={cn(
        // Phone: thumbnail beside the title only, the rest full width.
        // From sm the thumbnail gets its own column.
        "grid grid-cols-[auto_1fr] gap-3 rounded-2xl border-2 border-foreground/10 bg-card p-4 sm:gap-x-4",
        isNew && "border-primary",
      )}
    >
      <CourseThumbnail
        course={course}
        className="aspect-square w-14 self-start rounded-lg sm:row-span-2 sm:w-24"
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        {(done || isNew || !grouped) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {done && (
              <Badge variant="success">
                <CheckCircle2 aria-hidden />
                Selesai
              </Badge>
            )}
            {isNew && <Badge>Baru dibeli</Badge>}
            {/* Under a level and subject heading these would repeat it. */}
            {!grouped && (
              <>
                <LevelBadge level={course.level} />
                <Badge variant="secondary">{course.subject}</Badge>
              </>
            )}
          </div>
        )}
        <Title className="leading-snug font-semibold text-balance">{course.title}</Title>
      </div>

      <div className="col-span-2 flex min-w-0 flex-col gap-3 sm:col-span-1 sm:col-start-2">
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

        <p className="text-xs text-muted-foreground">
          {isNew ? "Baru saja dibeli" : `Dibeli ${purchasedFormat.format(item.purchasedAt)}`}
          {" · Rekaman bisa diputar ulang kapan saja"}
        </p>
      </div>
    </article>
  );
}
