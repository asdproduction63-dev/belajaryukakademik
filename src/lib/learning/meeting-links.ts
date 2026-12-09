import "server-only";

import { and, inArray, isNotNull } from "drizzle-orm";

import { db } from "@/db";
import { lessons } from "@/db/schema";

/**
 * Meeting links of the given courses, by lesson id. Owners only: the caller
 * passes courses the user has bought (from their enrollments), never a
 * course id taken from the request.
 */
export async function listMeetingLinks(
  courseIds: string[],
): Promise<Map<string, string>> {
  if (courseIds.length === 0) return new Map();
  const rows = await db
    .select({ id: lessons.id, meetingUrl: lessons.meetingUrl })
    .from(lessons)
    .where(and(inArray(lessons.courseId, courseIds), isNotNull(lessons.meetingUrl)));
  return new Map(rows.map((row) => [row.id, row.meetingUrl!]));
}
