import { CalendarClock, Check, ChevronRight, ClipboardCheck, FileText, PlayCircle } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { ClassroomLesson } from "@/lib/learning/classroom";
import { formatSchedule } from "@/lib/meetings";
import type { QuizSummary } from "@/lib/quiz/types";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Every lesson of an owned course in order, each with its state: done, next
 * up, or still ahead. `currentOrder` marks the lesson being viewed, when the
 * list sits beside one.
 */
export function ClassroomLessonList({
  slug,
  lessons,
  quizzes,
  nextOrder,
  currentOrder,
  className,
}: {
  slug: string;
  lessons: ClassroomLesson[];
  quizzes: QuizSummary[];
  nextOrder?: number;
  currentOrder?: number;
  className?: string;
}) {
  return (
    <ol
      className={cn(
        "divide-y overflow-hidden rounded-3xl border-2 border-foreground bg-card",
        className,
      )}
    >
      {lessons.map((lesson) => {
        const quiz = quizzes.find((item) => item.lessonId === lesson.id);
        return (
          <li key={lesson.id}>
            <LessonRow
              slug={slug}
              lesson={lesson}
              isNext={lesson.orderIndex === nextOrder}
              isCurrent={lesson.orderIndex === currentOrder}
            />
            {quiz && <QuizRow slug={slug} quiz={quiz} />}
          </li>
        );
      })}
    </ol>
  );
}

/** The lesson's quiz, indented under it because it belongs to that lesson. */
function QuizRow({ slug, quiz }: { slug: string; quiz: QuizSummary }) {
  return (
    <Link
      href={routes.learnQuiz(slug, quiz.orderIndex)}
      className="ml-14 flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed py-2.5 pr-4 text-sm transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset active:bg-muted"
    >
      <ClipboardCheck aria-hidden className="size-4 shrink-0" />
      <span className="min-w-32 flex-1">{quiz.title}</span>
      {quiz.passed ? (
        <Badge variant="success">Lulus, nilai {quiz.bestScore}</Badge>
      ) : quiz.attemptCount > 0 ? (
        <Badge variant="destructive">Belum lulus, {quiz.bestScore}</Badge>
      ) : (
        <Badge variant="secondary">Belum dikerjakan</Badge>
      )}
    </Link>
  );
}

function LessonRow({
  slug,
  lesson,
  isNext,
  isCurrent,
}: {
  slug: string;
  lesson: ClassroomLesson;
  isNext: boolean;
  isCurrent: boolean;
}) {
  // A recording wins; before it exists, the live schedule describes the meeting.
  const KindIcon = lesson.kind === "video" ? PlayCircle : lesson.startsAt !== null ? CalendarClock : FileText;
  const kindLabel =
    lesson.kind === "video"
      ? "Rekaman"
      : lesson.startsAt !== null
        ? `Live ${formatSchedule(lesson.startsAt)}`
        : "Materi teks";
  return (
    <Link
      href={routes.learnLesson(slug, lesson.orderIndex)}
      aria-current={isCurrent ? "page" : isNext ? "step" : undefined}
      className={cn(
        "flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset active:bg-muted",
        (isCurrent || isNext) && "bg-primary/5",
      )}
    >
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
          lesson.done
            ? "bg-emerald-600 text-white"
            : isNext || isCurrent
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground",
        )}
      >
        {lesson.done ? (
          <Check aria-hidden className="size-4" strokeWidth={3} />
        ) : (
          lesson.orderIndex
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="leading-snug font-medium">{lesson.title}</span>
        <span className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
          <KindIcon aria-hidden className="size-3.5" />
          Pertemuan {lesson.orderIndex} ·{" "}
          {kindLabel}
          {lesson.done && (
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              · Selesai
            </span>
          )}
          {isCurrent ? (
            <span className="font-medium text-primary">· Sedang dibuka</span>
          ) : (
            isNext && (
              <span className="font-medium text-primary">· Berikutnya</span>
            )
          )}
        </span>
      </span>
      <ChevronRight
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground"
      />
    </Link>
  );
}
