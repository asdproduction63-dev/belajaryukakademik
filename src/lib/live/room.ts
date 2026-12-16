import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { courses, lessons } from "@/db/schema";
import type { SessionUser } from "@/lib/auth/session";
import { hasCourseAccess } from "@/lib/learning/access";
import { LIVE_EARLY_MS, LIVE_ROOM, LIVE_WINDOW_MS } from "@/lib/meetings";

export type LiveRoom = {
  lessonId: string;
  courseId: string;
  courseTitle: string;
  lessonTitle: string;
  orderIndex: number;
  startsAt: number;
  opensAt: number;
  closesAt: number;
  /** Admins run the session; everyone else joins as a student. */
  isHost: boolean;
  phase: "early" | "open" | "ended";
};

export type LiveRoomResult =
  | { ok: true; room: LiveRoom }
  | { ok: false; reason: "not_found" | "no_access" };

/**
 * The one check for entering a live room, used by the page and by the token
 * endpoint: the lesson meets in our own room, and the user is an admin or owns
 * the course. `not_found` covers lessons that meet elsewhere or not at all.
 */
export async function findLiveRoom(
  user: SessionUser,
  slug: string,
  orderIndex: number,
  now = Date.now(),
): Promise<LiveRoomResult> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug) || !Number.isInteger(orderIndex) || orderIndex < 1 || orderIndex > 100_000) {
    return { ok: false, reason: "not_found" };
  }
  const [row] = await db
    .select({
      lessonId: lessons.id,
      courseId: courses.id,
      courseTitle: courses.title,
      lessonTitle: lessons.title,
      orderIndex: lessons.orderIndex,
      startsAt: lessons.startsAt,
      meetingUrl: lessons.meetingUrl,
    })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .where(and(eq(courses.slug, slug), eq(lessons.orderIndex, orderIndex)))
    .limit(1);
  if (!row) return { ok: false, reason: "not_found" };

  const isHost = user.role === "admin";
  if (!isHost && !(await hasCourseAccess(user.id, row.courseId))) {
    return { ok: false, reason: "no_access" };
  }
  if (row.meetingUrl !== LIVE_ROOM || !row.startsAt) return { ok: false, reason: "not_found" };

  const startsAt = row.startsAt.getTime();
  const opensAt = startsAt - LIVE_EARLY_MS;
  const closesAt = startsAt + LIVE_WINDOW_MS;
  return {
    ok: true,
    room: {
      lessonId: row.lessonId,
      courseId: row.courseId,
      courseTitle: row.courseTitle,
      lessonTitle: row.lessonTitle,
      orderIndex: row.orderIndex,
      startsAt,
      opensAt,
      closesAt,
      isHost,
      phase: now < opensAt ? "early" : now < closesAt ? "open" : "ended",
    },
  };
}
