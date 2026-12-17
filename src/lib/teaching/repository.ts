import "server-only";

import { and, asc, eq, gt, inArray } from "drizzle-orm";

import { db } from "@/db";
import { courses, courseTeachers, lessons, users } from "@/db/schema";
import { LIVE_ROOM, LIVE_WINDOW_MS, meetingPlatform, type MeetingPlatform } from "@/lib/meetings";
import { routes } from "@/lib/routes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A guru account, as the admin panel lists it for a course. */
export type CourseTeacher = { userId: string; name: string; email: string };

/** Whether a guru was given this course. The caller checks the role itself. */
export async function isCourseTeacher(userId: string, courseId: string): Promise<boolean> {
  const [row] = await db
    .select({ userId: courseTeachers.userId })
    .from(courseTeachers)
    .where(and(eq(courseTeachers.courseId, courseId), eq(courseTeachers.userId, userId)))
    .limit(1);
  return Boolean(row);
}

const teacherColumns = { userId: users.id, name: users.name, email: users.email };

/** Every guru account, to choose from. */
export async function listGuruAccounts(): Promise<CourseTeacher[]> {
  return db.select(teacherColumns).from(users).where(eq(users.role, "guru")).orderBy(asc(users.name));
}

export async function listCourseTeachers(courseId: string): Promise<CourseTeacher[]> {
  if (!UUID.test(courseId)) return [];
  return db
    .select(teacherColumns)
    .from(courseTeachers)
    .innerJoin(users, eq(courseTeachers.userId, users.id))
    // Someone who is no longer a guru has no access, so is not listed either.
    .where(and(eq(courseTeachers.courseId, courseId), eq(users.role, "guru")))
    .orderBy(asc(courseTeachers.createdAt));
}

/** Gives a guru this course; giving it twice changes nothing. */
export async function addCourseTeacher(
  courseId: string,
  userId: string,
): Promise<{ ok: true; teacher: CourseTeacher } | { ok: false; reason: "course_not_found" | "not_guru" }> {
  if (!UUID.test(courseId)) return { ok: false, reason: "course_not_found" };
  const [[course], [teacher]] = await Promise.all([
    db.select({ id: courses.id }).from(courses).where(eq(courses.id, courseId)).limit(1),
    db
      .select(teacherColumns)
      .from(users)
      .where(and(eq(users.id, userId), eq(users.role, "guru")))
      .limit(1),
  ]);
  if (!course) return { ok: false, reason: "course_not_found" };
  if (!teacher) return { ok: false, reason: "not_guru" };
  await db
    .insert(courseTeachers)
    .values({ courseId, userId: teacher.userId })
    .onConflictDoNothing();
  return { ok: true, teacher };
}

export async function removeCourseTeacher(courseId: string, userId: string): Promise<void> {
  if (!UUID.test(courseId)) return;
  await db
    .delete(courseTeachers)
    .where(and(eq(courseTeachers.courseId, courseId), eq(courseTeachers.userId, userId)));
}

export type TeachingSession = {
  orderIndex: number;
  title: string;
  startsAt: number;
  platform: MeetingPlatform;
  /** The room on this site, or the Zoom or Google Meet link. */
  joinUrl: string;
};

export type TeachingCourse = {
  id: string;
  title: string;
  level: string;
  subject: string;
  sessions: TeachingSession[];
};

/** The courses this account teaches, each with its running and upcoming live sessions. */
export async function listTeachingCourses(userId: string): Promise<TeachingCourse[]> {
  const mine = await db
    .select({
      id: courses.id,
      slug: courses.slug,
      title: courses.title,
      level: courses.level,
      subject: courses.subject,
    })
    .from(courseTeachers)
    .innerJoin(courses, eq(courseTeachers.courseId, courses.id))
    .where(eq(courseTeachers.userId, userId))
    .orderBy(asc(courses.title));
  if (mine.length === 0) return [];
  const rows = await db
    .select({
      courseId: lessons.courseId,
      orderIndex: lessons.orderIndex,
      title: lessons.title,
      startsAt: lessons.startsAt,
      meetingUrl: lessons.meetingUrl,
    })
    .from(lessons)
    .where(
      and(
        inArray(lessons.courseId, mine.map((course) => course.id)),
        gt(lessons.startsAt, new Date(Date.now() - LIVE_WINDOW_MS)),
      ),
    )
    .orderBy(asc(lessons.startsAt));
  return mine.map(({ slug, ...course }) => ({
    ...course,
    sessions: rows.flatMap((row) => {
      const platform = row.meetingUrl ? meetingPlatform(row.meetingUrl) : null;
      if (row.courseId !== course.id || !row.meetingUrl || !platform || !row.startsAt) return [];
      return [{
        orderIndex: row.orderIndex,
        title: row.title,
        startsAt: row.startsAt.getTime(),
        platform,
        joinUrl: row.meetingUrl === LIVE_ROOM ? routes.liveRoom(slug, row.orderIndex) : row.meetingUrl,
      }];
    }),
  }));
}
