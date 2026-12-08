import { CheckCircle2, FileText, PlayCircle } from "lucide-react";
import { LevelBadge } from "@/components/course/level-badge";
import Link from "next/link";

import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { MyCourse } from "@/lib/learning/my-courses";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { ProgressBar } from "./progress-bar";

const purchasedFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** One owned course: what it is, how far along, what comes next, and the way back in. */
export function MyCourseCard({
  item,
  grouped = false,
}: {
  item: MyCourse;
  /** Sits under a subject heading inside a level section. */
  grouped?: boolean;
}) {
  const { course, completedLessons, nextLesson, isNew } = item;
  const Title = grouped ? "h4" : "h3";
  const total = course.lessonCount;
  const done = total > 0 && completedLessons >= total;
  const action = done
    ? "Ulangi materi"
    : completedLessons > 0
      ? "Lanjut belajar"
      : "Mulai belajar";
  const NextIcon = nextLesson?.kind === "text" ? FileText : PlayCircle;

  return (
    <article
      className={cn(
        // Phone: thumbnail beside the title only, the rest full width.
        // From sm the thumbnail gets its own column.
        "grid grid-cols-[auto_1fr] gap-3 rounded-2xl bg-card p-4 border-2 border-foreground/10 sm:gap-x-4",
        isNew && "ring-2 ring-primary",
      )}
    >
      <CourseThumbnail
        course={course}
        className="aspect-square w-14 self-start rounded-lg sm:row-span-2 sm:w-24 [&>svg]:size-6 sm:[&>svg]:size-7"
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
        <Title className="leading-snug font-semibold text-balance">
          {course.title}
        </Title>
      </div>

      <div className="col-span-2 flex min-w-0 flex-col gap-2 sm:col-span-1 sm:col-start-2">
        {total === 0 ? (
          <p className="text-xs text-muted-foreground">
            Materi sedang disiapkan pengajar.
          </p>
        ) : (
          <ProgressBar
            label={`Progres ${course.title}`}
            completed={completedLessons}
            total={total}
          />
        )}

        {nextLesson && (
          <p className="flex items-start gap-1.5 text-sm">
            <NextIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <span className="min-w-0">
              <span className="text-muted-foreground">
                {completedLessons > 0 ? "Berikutnya" : "Mulai dari"} pertemuan{" "}
                {nextLesson.orderIndex}:
              </span>{" "}
              <span className="font-medium">{nextLesson.title}</span>
            </span>
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          {isNew ? "Baru saja dibeli" : `Dibeli ${purchasedFormat.format(item.purchasedAt)}`}
          {" · Akses selamanya"}
        </p>

        <Link
          href={routes.learn(course.slug)}
          aria-label={`${action}: ${course.title}`}
          className={buttonVariants({
            variant: done ? "outline" : "default",
            className: "mt-1 h-11 w-full text-base sm:h-8 sm:w-fit sm:px-4 sm:text-sm",
          })}
        >
          {action}
        </Link>
      </div>
    </article>
  );
}
