import "server-only";

import { and, asc, eq, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import { courses, lessons } from "@/db/schema";

import { dateToWibInput, wibInputToDate } from "@/lib/meetings";

import { MAX_PREVIEW_LESSONS, type LessonFormValues } from "./lesson-schema";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One lesson as the admin editor works with it ("" for no video or text). */
export type AdminLessonRow = {
  id: string;
  title: string;
  videoUrl: string;
  content: string;
  isPreview: boolean;
  meetingUrl: string;
  /** Jakarta time as the datetime-local input takes it, or "". */
  startsAt: string;
};

export type LessonFailureReason =
  | "course_not_found"
  | "lesson_not_found"
  | "too_many_previews"
  | "last_lesson"
  | "bad_order";

type Failure = { ok: false; reason: LessonFailureReason };
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function toRow(row: typeof lessons.$inferSelect): AdminLessonRow {
  return {
    id: row.id,
    title: row.title,
    videoUrl: row.videoUrl ?? "",
    content: row.content ?? "",
    isPreview: row.isPreview,
    meetingUrl: row.meetingUrl ?? "",
    startsAt: dateToWibInput(row.startsAt),
  };
}

function toColumns(values: LessonFormValues) {
  return {
    title: values.title,
    videoUrl: values.videoUrl || null,
    content: values.content || null,
    isPreview: values.isPreview,
    meetingUrl: values.meetingUrl || null,
    startsAt: wibInputToDate(values.startsAt),
  };
}

/** The lessons of a course in their order, for the admin editor. */
export async function listAdminLessons(courseId: string): Promise<AdminLessonRow[]> {
  if (!UUID.test(courseId)) return [];
  const rows = await db
    .select()
    .from(lessons)
    .where(eq(lessons.courseId, courseId))
    .orderBy(asc(lessons.orderIndex));
  return rows.map(toRow);
}

/**
 * Locks the course row for the rest of the transaction, so changes to one
 * course's lessons (numbering, preview limit) run one after another.
 */
export async function lockCourse(tx: Tx, courseId: string) {
  if (!UUID.test(courseId)) return null;
  const [course] = await tx
    .select({ id: courses.id, isPublished: courses.isPublished })
    .from(courses)
    .where(eq(courses.id, courseId))
    .for("update");
  return course ?? null;
}

async function previewsBesides(tx: Tx, courseId: string, lessonId?: string): Promise<number> {
  const [row] = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(lessons)
    .where(
      and(
        eq(lessons.courseId, courseId),
        eq(lessons.isPreview, true),
        lessonId ? ne(lessons.id, lessonId) : undefined,
      ),
    );
  return row?.n ?? 0;
}

/** Gives the course's lessons the numbers 1..n in the order of `ids`. */
async function renumber(tx: Tx, courseId: string, ids: string[]) {
  if (ids.length === 0) return;
  // The (course, order) index is checked row by row: move everyone out of the
  // way first, then into place.
  await tx
    .update(lessons)
    .set({ orderIndex: sql`${lessons.orderIndex} + 100000` })
    .where(eq(lessons.courseId, courseId));
  const position = sql.join(
    ids.map((id, i) => sql`when ${id}::uuid then ${i + 1}::int`),
    sql` `,
  );
  await tx
    .update(lessons)
    .set({ orderIndex: sql`case ${lessons.id} ${position} end` })
    .where(eq(lessons.courseId, courseId));
}

/** Adds a lesson at the end of the course. At most MAX_PREVIEW_LESSONS free previews. */
export async function createLesson(
  courseId: string,
  values: LessonFormValues,
): Promise<{ ok: true; lesson: AdminLessonRow } | Failure> {
  return db.transaction(async (tx) => {
    if (!(await lockCourse(tx, courseId))) return { ok: false, reason: "course_not_found" };
    if (values.isPreview && (await previewsBesides(tx, courseId)) >= MAX_PREVIEW_LESSONS) {
      return { ok: false, reason: "too_many_previews" };
    }
    const [last] = await tx
      .select({ n: sql<number>`coalesce(max(${lessons.orderIndex}), 0)::int` })
      .from(lessons)
      .where(eq(lessons.courseId, courseId));
    const [row] = await tx
      .insert(lessons)
      .values({ courseId, orderIndex: (last?.n ?? 0) + 1, ...toColumns(values) })
      .returning();
    return { ok: true, lesson: toRow(row) };
  });
}

/** Replaces a lesson's title, video, text and preview flag; its place stays. */
export async function updateLesson(
  courseId: string,
  lessonId: string,
  values: LessonFormValues,
): Promise<{ ok: true; lesson: AdminLessonRow } | Failure> {
  if (!UUID.test(lessonId)) return { ok: false, reason: "lesson_not_found" };
  return db.transaction(async (tx) => {
    if (!(await lockCourse(tx, courseId))) return { ok: false, reason: "course_not_found" };
    if (
      values.isPreview &&
      (await previewsBesides(tx, courseId, lessonId)) >= MAX_PREVIEW_LESSONS
    ) {
      return { ok: false, reason: "too_many_previews" };
    }
    const [row] = await tx
      .update(lessons)
      .set(toColumns(values))
      .where(and(eq(lessons.id, lessonId), eq(lessons.courseId, courseId)))
      .returning();
    return row ? { ok: true, lesson: toRow(row) } : { ok: false, reason: "lesson_not_found" };
  });
}

/**
 * Deletes a lesson and closes the gap in the numbering. A course in the
 * catalog keeps at least one lesson: hide the course first to empty it.
 */
export async function deleteLesson(courseId: string, lessonId: string): Promise<{ ok: true } | Failure> {
  if (!UUID.test(lessonId)) return { ok: false, reason: "lesson_not_found" };
  return db.transaction(async (tx) => {
    const course = await lockCourse(tx, courseId);
    if (!course) return { ok: false, reason: "course_not_found" };
    const rest = await tx
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(asc(lessons.orderIndex));
    if (!rest.some((l) => l.id === lessonId)) return { ok: false, reason: "lesson_not_found" };
    if (course.isPublished && rest.length === 1) return { ok: false, reason: "last_lesson" };
    await tx.delete(lessons).where(eq(lessons.id, lessonId));
    await renumber(
      tx,
      courseId,
      rest.map((l) => l.id).filter((id) => id !== lessonId),
    );
    return { ok: true };
  });
}

/** Puts the course's lessons in the order of `lessonIds`, which must list each exactly once. */
export async function reorderLessons(
  courseId: string,
  lessonIds: string[],
): Promise<{ ok: true; lessons: AdminLessonRow[] } | Failure> {
  return db.transaction(async (tx) => {
    if (!(await lockCourse(tx, courseId))) return { ok: false, reason: "course_not_found" };
    const current = await tx
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.courseId, courseId));
    const known = new Set(current.map((l) => l.id));
    if (
      lessonIds.length !== known.size ||
      new Set(lessonIds).size !== lessonIds.length ||
      !lessonIds.every((id) => known.has(id))
    ) {
      return { ok: false, reason: "bad_order" };
    }
    await renumber(tx, courseId, lessonIds);
    const rows = await tx
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(asc(lessons.orderIndex));
    return { ok: true, lessons: rows.map(toRow) };
  });
}
