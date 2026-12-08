import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { enrollments, lessonProgress, lessons } from "@/db/schema";
import {
  listLessonOutline,
  type PublicLessonOutline,
} from "@/lib/courses/repository";
import { listEnrollments } from "@/lib/payments/orders";

export type LessonWithProgress = PublicLessonOutline & {
  done: boolean;
  /** When it was marked done; null while not done. */
  completedAt: number | null;
};

export type CourseProgress = {
  lessons: LessonWithProgress[];
  completedLessons: number;
  totalLessons: number;
  /** First lesson not done yet, in course order; null when all are done. */
  nextLesson: LessonWithProgress | null;
};

/**
 * Lessons marked done under one enrollment, by lesson id. Only lessons of the
 * enrollment's own course count, whatever rows exist.
 */
async function completedLessons(
  enrollmentId: string,
): Promise<Map<string, number>> {
  const rows = await db
    .select({
      lessonId: lessonProgress.lessonId,
      completedAt: lessonProgress.completedAt,
    })
    .from(lessonProgress)
    .innerJoin(enrollments, eq(enrollments.id, lessonProgress.enrollmentId))
    .innerJoin(
      lessons,
      and(
        eq(lessons.id, lessonProgress.lessonId),
        eq(lessons.courseId, enrollments.courseId),
      ),
    )
    .where(eq(lessonProgress.enrollmentId, enrollmentId));
  return new Map(rows.map((row) => [row.lessonId, row.completedAt.getTime()]));
}

/**
 * Every lesson of the course with whether this enrollment finished it. The
 * caller must have checked access: pass an enrollment that grants it.
 */
export async function getCourseProgress(
  enrollmentId: string,
  courseId: string,
): Promise<CourseProgress> {
  const [outline, done] = await Promise.all([
    listLessonOutline(courseId),
    completedLessons(enrollmentId),
  ]);
  const withProgress = outline.map((lesson) => {
    const completedAt = done.get(lesson.id) ?? null;
    return { ...lesson, done: completedAt !== null, completedAt };
  });
  return {
    lessons: withProgress,
    completedLessons: withProgress.filter((lesson) => lesson.done).length,
    totalLessons: withProgress.length,
    nextLesson: withProgress.find((lesson) => !lesson.done) ?? null,
  };
}

export type SetLessonDoneResult =
  | {
      ok: true;
      done: boolean;
      completedAt: number | null;
      progress: CourseProgress;
    }
  | { ok: false; reason: "not_owned" | "lesson_not_found" };

/**
 * Marks one lesson done (or not done) for the user. Only through an enrollment
 * that grants access, and only for a lesson of that same course. Idempotent:
 * marking twice keeps the first completed_at, undoing twice is a no-op.
 */
export async function setLessonDone({
  userId,
  slug,
  orderIndex,
  done,
  now,
}: {
  userId: string;
  slug: string;
  orderIndex: number;
  done: boolean;
  now: number;
}): Promise<SetLessonDoneResult> {
  const enrollment = (await listEnrollments(userId)).find(
    (item) => item.slug === slug,
  );
  if (!enrollment) return { ok: false, reason: "not_owned" };

  const [lesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(
      and(
        eq(lessons.courseId, enrollment.courseId),
        eq(lessons.orderIndex, orderIndex),
      ),
    )
    .limit(1);
  if (!lesson) return { ok: false, reason: "lesson_not_found" };

  if (done) {
    await db
      .insert(lessonProgress)
      .values({
        enrollmentId: enrollment.enrollmentId,
        lessonId: lesson.id,
        completedAt: new Date(now),
      })
      .onConflictDoNothing();
  } else {
    await db
      .delete(lessonProgress)
      .where(
        and(
          eq(lessonProgress.enrollmentId, enrollment.enrollmentId),
          eq(lessonProgress.lessonId, lesson.id),
        ),
      );
  }

  const progress = await getCourseProgress(
    enrollment.enrollmentId,
    enrollment.courseId,
  );
  const saved = progress.lessons.find((item) => item.id === lesson.id);
  return {
    ok: true,
    done: saved?.done ?? done,
    completedAt: saved?.completedAt ?? null,
    progress,
  };
}
