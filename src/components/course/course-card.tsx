import Link from "next/link";

import type { Course } from "@/lib/courses/types";
import { routes } from "@/lib/routes";

import { CourseThumbnail } from "./course-thumbnail";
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
 * One course in the catalog: the cover (subject on its level color), the
 * title, and the price on the kunyit tag. The whole card is the link. On hover
 * it lifts like a sticker (DESIGN.md: only cards and the main button lift).
 */
export function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <Link
      href={routes.course(course.slug)}
      // Phones: compact row (cover left) so several courses and prices fit on one screen.
      className="group flex w-full overflow-hidden rounded-2xl border-2 border-foreground/12 bg-card transition-[border-color,box-shadow,translate] hover:-translate-y-0.5 hover:border-foreground hover:shadow-sticker focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 active:shadow-none sm:flex-col"
    >
      <CourseThumbnail
        course={course}
        className="aspect-auto w-28 shrink-0 sm:aspect-[2/1] sm:w-full"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <h3 className="line-clamp-2 text-base leading-snug font-semibold text-balance sm:text-lg">
          {course.title}
        </h3>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {course.lessonCount} pertemuan
          {course.hasSampleQuiz && (
            <span className="font-semibold text-violet"> · Ada kuis contoh</span>
          )}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <PriceTag amount={course.price} label className="text-base sm:text-lg" />
          <span className="hidden text-sm font-semibold text-primary underline-offset-4 group-hover:underline sm:inline">
            Lihat isi kelas
          </span>
        </div>
      </div>
    </Link>
  );
}
