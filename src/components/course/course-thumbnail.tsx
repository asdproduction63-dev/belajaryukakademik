import type { Course } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

import { LEVEL_STYLE } from "./level-badge";

/**
 * A course without a photo gets a cover made of what parents look for first:
 * the subject, large, on its level's color. No stock icon: the words are the picture.
 */
export function CourseThumbnail({
  course,
  className,
}: {
  course: Pick<Course, "title" | "subject" | "level" | "thumbnailUrl">;
  className?: string;
}) {
  if (course.thumbnailUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote hosts are not configured yet
      <img
        src={course.thumbnailUrl}
        alt=""
        width={640}
        height={360}
        loading="lazy"
        className={cn("aspect-[16/9] w-full object-cover", className)}
      />
    );
  }

  const style = LEVEL_STYLE[course.level];
  return (
    <div
      aria-hidden
      className={cn(
        "@container relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden p-3 sm:p-4",
        style.tint,
        className,
      )}
    >
      <span
        className={cn(
          "self-start rounded-md px-2 py-0.5 font-display text-sm font-semibold",
          style.solid,
        )}
      >
        {course.level}
      </span>
      <span
        className={cn(
          // Too narrow to set the word whole (small covers): the level alone carries it.
          "hidden font-display leading-[0.95] font-bold text-balance @[7rem]:block",
          "text-lg @[14rem]:text-[2rem]",
          style.ink,
        )}
      >
        {course.subject}
      </span>
    </div>
  );
}
