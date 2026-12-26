import Link from "next/link";

import type { Course } from "@/lib/courses/types";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { CourseThumbnail } from "./course-thumbnail";
import { LEVEL_STYLE } from "./level-badge";
import { PriceTag } from "./price-tag";

export type CourseCardData = Pick<
  Course,
  | "slug"
  | "title"
  | "level"
  | "subject"
  | "price"
  | "thumbnailUrl"
  | "lessonCount"
  | "hasSampleQuiz"
>;

/**
 * One course as a study card: the cover drawing on top, then the title and the
 * price on the kunyit tag. The whole card is the link, and it lies on a second
 * sheet in the color of its level, like the next card of the deck.
 *
 * `compact` turns it into a row on phones, for the "Lihat semua" list where
 * several courses and prices must fit on one screen.
 */
export function CourseCard({ course, compact = false }: { course: CourseCardData; compact?: boolean }) {
  return (
    <Link
      href={routes.course(course.slug)}
      draggable={false}
      className={cn(
        "group flex w-full flex-col overflow-hidden rounded-3xl border-2 border-foreground bg-card transition-[box-shadow,translate] hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-0",
        LEVEL_STYLE[course.level].sheet,
        compact && "max-sm:flex-row max-sm:rounded-2xl",
      )}
    >
      <CourseThumbnail
        course={course}
        className={cn(
          "aspect-[3/2] shrink-0 border-b-2 border-foreground",
          compact && "max-sm:aspect-auto max-sm:w-28 max-sm:border-r-2 max-sm:border-b-0",
        )}
      />
      <div className={cn("flex min-w-0 flex-1 flex-col gap-1.5 p-4", compact && "max-sm:p-3")}>
        <h3
          className={cn(
            "line-clamp-3 text-xl leading-snug font-semibold text-balance",
            compact && "max-sm:line-clamp-2 max-sm:text-base",
          )}
        >
          {course.title}
        </h3>
        <p className="text-sm text-muted-foreground">
          {course.lessonCount} pertemuan
          {course.hasSampleQuiz && <span className="font-semibold text-violet"> · Ada kuis contoh</span>}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <PriceTag amount={course.price} label className={cn("text-xl", compact && "max-sm:text-base")} />
          <span
            className={cn(
              "text-sm font-semibold text-primary underline-offset-4 group-hover:underline",
              compact && "max-sm:hidden",
            )}
          >
            Lihat kelas
          </span>
        </div>
      </div>
    </Link>
  );
}
