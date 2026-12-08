import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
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
>;

export function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <Link
      href={routes.course(course.slug)}
      // Phones: compact row (thumbnail left) so several courses and prices fit on one screen.
      className="group flex w-full overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition hover:shadow-md hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-col"
    >
      <CourseThumbnail
        course={course}
        className="aspect-auto w-24 shrink-0 sm:aspect-[16/9] sm:w-full [&>svg]:size-8 sm:[&>svg]:size-12"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:gap-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge>{course.level}</Badge>
          <Badge variant="secondary">{course.subject}</Badge>
        </div>
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold group-hover:text-primary sm:text-base">
          {course.title}
        </h3>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {course.lessonCount} pertemuan
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <PriceTag amount={course.price} className="text-base sm:text-lg" />
          <span className="hidden items-center gap-1 text-sm font-medium text-primary sm:inline-flex">
            Lihat detail
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
