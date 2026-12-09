import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db";
import { courses, lessons } from "@/db/schema";

import { courseWithCount, toCourse } from "./repository";
import type { Course, Lesson } from "./types";

/**
 * Cache tag of everything public about courses: catalog, detail and preview
 * pages, checkout prices. Admin changes to a course or its lessons invalidate it
 * (see revalidateCatalog), so a new price or a hidden course shows at once.
 */
export const CATALOG_TAG = "catalog";

/** Marks a locked lesson that has a video, without giving out its address. */
export const LOCKED_VIDEO = "locked";

const SLUG = /^[a-z0-9-]{1,120}$/;

/** Published courses, newest first. */
export async function getPublishedCourses(): Promise<Course[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await db
    .select(courseWithCount)
    .from(courses)
    .where(eq(courses.isPublished, true))
    .orderBy(desc(courses.createdAt));
  return rows.map(toCourse);
}

/** A published course by slug; null when unknown or hidden. */
export async function getPublishedCourseBySlug(slug: string): Promise<Course | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!SLUG.test(slug)) return null;
  const [row] = await db
    .select(courseWithCount)
    .from(courses)
    .where(and(eq(courses.slug, slug), eq(courses.isPublished, true)))
    .limit(1);
  return row ? toCourse(row) : null;
}

/**
 * A course's lessons as visitors may see them, in order. Free previews come
 * whole; a locked lesson keeps its title and whether it has a video
 * (LOCKED_VIDEO), never its text or video address: those are for owners only.
 */
export async function getLessonsForCourse(courseId: string): Promise<Lesson[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await db
    .select()
    .from(lessons)
    .where(eq(lessons.courseId, courseId))
    .orderBy(asc(lessons.orderIndex));
  return rows.map((row) => ({
    id: row.id,
    courseId: row.courseId,
    title: row.title,
    orderIndex: row.orderIndex,
    isPreview: row.isPreview,
    videoUrl: row.isPreview ? row.videoUrl : row.videoUrl ? LOCKED_VIDEO : null,
    content: row.isPreview ? row.content : null,
    startsAt: row.startsAt?.getTime() ?? null,
  }));
}

/** Every free preview lesson of a published course, for prerendering their pages. */
export async function getPreviewLessonParams(): Promise<{ slug: string; order: string }[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await db
    .select({ slug: courses.slug, order: lessons.orderIndex })
    .from(lessons)
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(and(eq(courses.isPublished, true), eq(lessons.isPreview, true)));
  return rows.map((row) => ({ slug: row.slug, order: String(row.order) }));
}

/**
 * Free-preview lessons per published course: how many, and the first one (to
 * open straight away). Courses without a preview are left out.
 */
export async function getPreviewSummary(): Promise<
  Record<string, { count: number; firstOrder: number }>
> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await db
    .select({
      courseId: lessons.courseId,
      count: sql<number>`count(*)`,
      firstOrder: sql<number>`min(${lessons.orderIndex})`,
    })
    .from(lessons)
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(and(eq(courses.isPublished, true), eq(lessons.isPreview, true)))
    .groupBy(lessons.courseId);
  return Object.fromEntries(
    rows.map((row) => [row.courseId, { count: Number(row.count), firstOrder: Number(row.firstOrder) }]),
  );
}
