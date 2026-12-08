import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { enrollments, lessons, orders } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import type { PreviewLessonMaterial } from "@/lib/courses/repository";

import { enrollmentOrderJoin, grantsAccess } from "./access-rule";

/**
 * Whether the user may open every lesson of the course: an enrollment backed by
 * a paid order (see access-rule.ts), created the moment the order is paid.
 */
export async function hasCourseAccess(
  userId: string,
  courseId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .leftJoin(orders, enrollmentOrderJoin)
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.courseId, courseId),
        grantsAccess,
      ),
    )
    .limit(1);
  return Boolean(row);
}

/** Access of whoever is signed in; false when signed out. */
export async function currentUserOwnsCourse(courseId: string): Promise<boolean> {
  const user = await getSessionUser();
  return user ? hasCourseAccess(user.id, courseId) : false;
}

/**
 * Full material of a lesson, only for a user with access to its course. The
 * access rule sits in the same query (like is_preview for free previews), so
 * no caller can read paid material by forgetting a check: without access the
 * answer is null, exactly as for a lesson that does not exist.
 */
export async function findOwnedLessonMaterial(
  userId: string,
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
    .innerJoin(
      enrollments,
      and(
        eq(enrollments.courseId, lessons.courseId),
        eq(enrollments.userId, userId),
      ),
    )
    .leftJoin(orders, enrollmentOrderJoin)
    .where(
      and(
        eq(lessons.courseId, courseId),
        eq(lessons.orderIndex, orderIndex),
        grantsAccess,
      ),
    )
    .limit(1);
  return row ?? null;
}
