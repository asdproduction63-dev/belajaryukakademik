import type { Course } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

import { LEVEL_STYLE } from "./level-badge";
import { SubjectArt } from "./subject-art";

/**
 * A course without a photo gets a cover made of what parents look for first:
 * the level and the subject, large, on its level's color, beside a drawing of
 * the subject (SubjectArt) whose formula matches the level.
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
      <SubjectArt
        subject={course.subject}
        level={course.level}
        className={cn(
          // Small covers (list rows, checkout): only the drawing; the text beside it names the level.
          "absolute inset-2",
          // Wider covers: it takes the right side, beside the subject name.
          "@[7rem]:inset-x-auto @[7rem]:top-3 @[7rem]:right-3 @[7rem]:bottom-3 @[7rem]:w-[52%]",
          style.ink,
        )}
      />
      <span
        className={cn(
          "relative hidden self-start rounded-md px-2 py-0.5 font-display text-sm font-semibold @[7rem]:block",
          style.solid,
        )}
      >
        {course.level}
      </span>
      <span
        className={cn(
          // Too narrow to set the word whole beside the drawing: the level alone carries it.
          "relative hidden max-w-[58%] font-display leading-[0.95] font-bold text-balance @[11rem]:block",
          "text-lg @[14rem]:text-[2rem]",
          style.ink,
        )}
      >
        {course.subject}
      </span>
    </div>
  );
}
