import "server-only";

import { count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { courses, enrollments, lessons, orders } from "@/db/schema";
import { EMPTY_FILTERS, filterCourses, type CatalogFilters } from "@/lib/courses/filters";
import { courseWithCount, toCourse } from "@/lib/courses/repository";
import type { Course } from "@/lib/courses/types";

import type { CourseFormValues } from "./course-schema";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Catalog state filter of the admin list: `?status=tayang|tersembunyi`. */
export type PublicationFilter = "published" | "hidden" | null;

export function parsePublicationFilter(value: string | null): PublicationFilter {
  if (value === "tayang") return "published";
  if (value === "tersembunyi") return "hidden";
  return null;
}

/**
 * Every course for the admin panel, shown or hidden, newest first. Optional
 * filters: catalog state, plus level, subject and title search as in the
 * public catalog.
 */
export async function listAdminCourses(
  filters: CatalogFilters = EMPTY_FILTERS,
  status: PublicationFilter = null,
): Promise<Course[]> {
  const rows = await db
    .select(courseWithCount)
    .from(courses)
    .where(status ? eq(courses.isPublished, status === "published") : undefined)
    .orderBy(desc(courses.createdAt));
  return filterCourses(rows.map(toCourse), filters);
}

/** One course by id, shown or hidden; null for an unknown or malformed id. */
export async function findAdminCourse(id: string): Promise<Course | null> {
  if (!UUID.test(id)) return null;
  const [row] = await db.select(courseWithCount).from(courses).where(eq(courses.id, id)).limit(1);
  return row ? toCourse(row) : null;
}

export type SaveCourseFailure =
  | { ok: false; reason: "slug_taken" }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "no_lessons" };

/** Postgres unique_violation on the slug index. */
function isSlugTaken(error: unknown): boolean {
  const cause = (error as { cause?: { code?: string; constraint?: string } })?.cause ?? error;
  const { code, constraint } = cause as { code?: string; constraint?: string };
  return code === "23505" && (constraint ?? "").includes("slug");
}

/**
 * Adds a course (PRD feature 14). It starts hidden unless asked otherwise, and
 * cannot be shown before it has a lesson, so a new course is always hidden.
 */
export async function createCourse(
  values: CourseFormValues,
): Promise<{ ok: true; course: Course } | SaveCourseFailure> {
  if (values.isPublished) return { ok: false, reason: "no_lessons" };
  try {
    const [row] = await db
      .insert(courses)
      .values({ ...values, thumbnailUrl: values.thumbnailUrl || null })
      .returning({ id: courses.id });
    return { ok: true, course: (await findAdminCourse(row.id))! };
  } catch (error) {
    if (isSlugTaken(error)) return { ok: false, reason: "slug_taken" };
    throw error;
  }
}

/**
 * Changes a course: any of its fields, price included. A new price applies to
 * new orders only; orders keep the amount the buyer was shown.
 */
export async function updateCourse(
  id: string,
  changes: Partial<CourseFormValues>,
): Promise<{ ok: true; course: Course } | SaveCourseFailure> {
  if (!UUID.test(id)) return { ok: false, reason: "not_found" };
  const { thumbnailUrl, ...rest } = changes;
  try {
    // The course row stays locked until commit, as in the lessons repository:
    // a lesson cannot be deleted between the count and showing the course.
    const failure = await db.transaction(async (tx) => {
      const [current] = await tx
        .select({ id: courses.id })
        .from(courses)
        .where(eq(courses.id, id))
        .for("update");
      if (!current) return "not_found" as const;
      if (changes.isPublished) {
        const [row] = await tx
          .select({ n: count() })
          .from(lessons)
          .where(eq(lessons.courseId, id));
        if ((row?.n ?? 0) === 0) return "no_lessons" as const;
      }
      await tx
        .update(courses)
        .set({
          ...rest,
          ...(thumbnailUrl !== undefined && { thumbnailUrl: thumbnailUrl || null }),
          updatedAt: new Date(),
        })
        .where(eq(courses.id, id));
      return null;
    });
    if (failure) return { ok: false, reason: failure };
  } catch (error) {
    if (isSlugTaken(error)) return { ok: false, reason: "slug_taken" };
    throw error;
  }
  return { ok: true, course: (await findAdminCourse(id))! };
}

/**
 * Deletes a course nobody has ordered (its lessons go with it). A course with
 * orders or students is kept for their history and access: hide it instead.
 */
export async function deleteCourse(
  id: string,
): Promise<{ ok: true } | { ok: false; reason: "not_found" | "has_orders" }> {
  if (!(await findAdminCourse(id))) return { ok: false, reason: "not_found" };
  const [[ordered], [enrolled]] = await Promise.all([
    db.select({ n: count() }).from(orders).where(eq(orders.courseId, id)),
    db.select({ n: count() }).from(enrollments).where(eq(enrollments.courseId, id)),
  ]);
  if ((ordered?.n ?? 0) > 0 || (enrolled?.n ?? 0) > 0) {
    return { ok: false, reason: "has_orders" };
  }
  try {
    await db.delete(courses).where(eq(courses.id, id));
  } catch (error) {
    // An order made between the count and the delete: the foreign key refuses.
    const code = ((error as { cause?: { code?: string } })?.cause ?? error) as { code?: string };
    if (code.code === "23503") return { ok: false, reason: "has_orders" };
    throw error;
  }
  return { ok: true };
}
