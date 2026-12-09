import { CalendarClock, ChevronRight, FileText, Lock, PlayCircle } from "lucide-react";
import Link from "next/link";

import type { Course, Lesson } from "@/lib/courses/types";
import { formatSchedule } from "@/lib/meetings";
import { cn } from "@/lib/utils";

import { LockedLessonDialog } from "./locked-lesson-dialog";

/** Context needed to offer the buy dialog when a locked lesson is tapped. */
export type UnlockContext = {
  course: Course;
  signedIn: boolean;
  hasPreviews: boolean;
};

/**
 * One lesson row. Free previews link to `href`; everything else is locked
 * and says so in text, not only with an icon; with `unlock` it opens the buy dialog.
 */
export function LessonCard({
  lesson,
  href,
  unlock,
}: {
  lesson: Lesson;
  href?: string;
  unlock?: UnlockContext;
}) {
  if (lesson.isPreview && href) {
    return (
      <Link
        href={href}
        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted"
      >
        <LessonNumber value={lesson.orderIndex} />
        <LessonTitle lesson={lesson} />
        <ChevronRight
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground"
        />
      </Link>
    );
  }
  // A span, not a div: it may sit inside the dialog's <button> trigger.
  const row = (
    <span className="flex items-center gap-3 px-4 py-3">
      <LessonNumber value={lesson.orderIndex} muted={!lesson.isPreview} />
      <LessonTitle lesson={lesson} />
    </span>
  );
  if (!lesson.isPreview && unlock) {
    return (
      <LockedLessonDialog lesson={lesson} {...unlock}>
        {row}
      </LockedLessonDialog>
    );
  }
  return row;
}

export function LessonNumber({
  value,
  muted = false,
}: {
  value: number;
  muted?: boolean;
}) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
        muted ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
      )}
    >
      {value}
    </span>
  );
}

export function LessonTitle({ lesson }: { lesson: Lesson }) {
  const Icon = lesson.videoUrl ? PlayCircle : lesson.startsAt !== null ? CalendarClock : FileText;
  const kindLabel = lesson.videoUrl
    ? "Rekaman + materi"
    : lesson.startsAt !== null
      ? `Live ${formatSchedule(lesson.startsAt)}`
      : "Materi teks";
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span
        className={cn(
          "text-sm font-medium",
          !lesson.isPreview && "text-muted-foreground",
        )}
      >
        {lesson.title}
      </span>
      {/* Labels sit under the title so they never squeeze long titles on phones. */}
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Icon aria-hidden className="size-3.5" />
          {kindLabel}
        </span>
        <AccessLabel isPreview={lesson.isPreview} />
      </span>
    </span>
  );
}

function AccessLabel({ isPreview }: { isPreview: boolean }) {
  return isPreview ? (
    <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
      Gratis
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-medium">
      <Lock aria-hidden className="size-3" />
      Terkunci
    </span>
  );
}
