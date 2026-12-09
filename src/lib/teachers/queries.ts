import "server-only";

import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";

import { db } from "@/db";
import { teachers, type TeacherRow } from "@/db/schema";
import type { Level, Subject } from "@/lib/courses/types";

import type { Teacher } from "./types";

/** Cache tag of the public teacher page; admin changes expire it. */
export const TEACHERS_TAG = "teachers";

export function toTeacher(row: TeacherRow): Teacher {
  return {
    id: row.id,
    name: row.name,
    headline: row.headline,
    subjects: row.subjects as Subject[],
    levels: row.levels as Level[],
    bio: row.bio,
    education: row.education,
    photoUrl: row.photoUrl,
    sortOrder: row.sortOrder,
    isPublished: row.isPublished,
  };
}

/** Teachers shown on /pengajar, in the admin's order. */
export async function getPublishedTeachers(): Promise<Teacher[]> {
  "use cache";
  cacheTag(TEACHERS_TAG);
  cacheLife("hours");
  const rows = await db
    .select()
    .from(teachers)
    .where(eq(teachers.isPublished, true))
    .orderBy(asc(teachers.sortOrder), asc(teachers.createdAt));
  return rows.map(toTeacher);
}

/** Call after an admin adds, edits, hides or deletes a teacher. */
export function revalidateTeachers(): void {
  revalidateTag(TEACHERS_TAG, { expire: 0 });
}
