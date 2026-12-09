import "server-only";

import { and, asc, eq, getTableColumns, inArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { courses, lessons, type CourseRow } from "@/db/schema";

import type { Course, Subject } from "./types";

// Columns are qualified by hand: drizzle renders them unqualified here, and inside the
// subquery a bare "id" would resolve to lessons.id, not courses.id.
const lessonCount = sql<number>`(select count(*) from "lessons" where "lessons"."course_id" = "courses"."id")`;

/** Course columns plus its lesson count; shared with the admin repository. */
export const courseWithCount = { ...getTableColumns(courses), lessonCount };

export function toCourse(row: CourseRow & { lessonCount: number }): Course {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    level: row.level,
    subject: row.subject as Subject,
    description: row.description,
    syllabus: row.syllabus,
    price: row.price,
    thumbnailUrl: row.thumbnailUrl,
    isPublished: row.isPublished,
    createdAt: row.createdAt.getTime(),
    lessonCount: Number(row.lessonCount),
  };
}

/** A published course by slug, or null (drafts are treated as not found). */
export async function findPublishedCourseBySlug(
  slug: string,
): Promise<Course | null> {
  const [row] = await db
    .select(courseWithCount)
    .from(courses)
    .where(and(eq(courses.slug, slug), eq(courses.isPublished, true)))
    .limit(1);
  return row ? toCourse(row) : null;
}

/**
 * Public outline of a lesson: enough to show the meeting list, never the material itself.
 * Video URLs and text content stay behind access checks.
 */
export type PublicLessonOutline = {
  id: string;
  title: string;
  orderIndex: number;
  /** "video": the meeting has a recording. */
  kind: "video" | "text";
  isPreview: boolean;
  /** Live session start (ms); the schedule is public, the meeting link is not. */
  startsAt: number | null;
};

export type PreviewLessonMaterial = {
  id: string;
  title: string;
  orderIndex: number;
  videoUrl: string | null;
  content: string | null;
};

/**
 * Full material of one free-preview lesson, or null when the lesson does not exist
 * or is not a preview. The is_preview check sits in the query, so locked material is
 * never read from the database on this path.
 */
export async function findPreviewLessonMaterial(
  courseId: string,
  orderIndex: number,
): Promise<PreviewLessonMaterial | null> {
  const [row] = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      orderIndex: lessons.orderIndex,
      videoUrl: lessons.videoUrl,
      content: lessons.content,
    })
    .from(lessons)
    .where(
      and(
        eq(lessons.courseId, courseId),
        eq(lessons.orderIndex, orderIndex),
        eq(lessons.isPreview, true),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function listLessonOutline(
  courseId: string,
): Promise<PublicLessonOutline[]> {
  const rows = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      orderIndex: lessons.orderIndex,
      hasVideo: sql<boolean>`${lessons.videoUrl} is not null`,
      isPreview: lessons.isPreview,
      startsAt: lessons.startsAt,
    })
    .from(lessons)
    .where(eq(lessons.courseId, courseId))
    .orderBy(asc(lessons.orderIndex));
  return rows.map(({ hasVideo, startsAt, ...lesson }) => ({
    ...lesson,
    kind: hasVideo ? "video" : "text",
    startsAt: startsAt?.getTime() ?? null,
  }));
}

/**
 * Courses by id, drafts included: a course taken off the catalog stays open to
 * the people who bought it.
 */
export async function listCoursesByIds(ids: string[]): Promise<Course[]> {
  if (ids.length === 0) return [];
  const rows = await db
    .select(courseWithCount)
    .from(courses)
    .where(inArray(courses.id, ids));
  return rows.map(toCourse);
}
