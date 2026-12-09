import "server-only";

import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { teachers } from "@/db/schema";
import { toTeacher } from "@/lib/teachers/queries";
import type { Teacher } from "@/lib/teachers/types";

import type { TeacherFormValues } from "./teacher-schema";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Every teacher, shown or hidden, in page order. */
export async function listAdminTeachers(): Promise<Teacher[]> {
  const rows = await db
    .select()
    .from(teachers)
    .orderBy(asc(teachers.sortOrder), asc(teachers.createdAt));
  return rows.map(toTeacher);
}

/** One teacher by id; null for an unknown or malformed id. */
export async function findAdminTeacher(id: string): Promise<Teacher | null> {
  if (!UUID.test(id)) return null;
  const [row] = await db.select().from(teachers).where(eq(teachers.id, id)).limit(1);
  return row ? toTeacher(row) : null;
}

/** Empty optional text is stored as null, like course thumbnails. */
function toColumns(values: Partial<TeacherFormValues>) {
  const { education, photoUrl, ...rest } = values;
  return {
    ...rest,
    ...(education !== undefined && { education: education || null }),
    ...(photoUrl !== undefined && { photoUrl: photoUrl || null }),
  };
}

export async function createTeacher(values: TeacherFormValues): Promise<Teacher> {
  const [row] = await db
    .insert(teachers)
    .values({ ...toColumns(values), name: values.name, headline: values.headline })
    .returning();
  return toTeacher(row);
}

export async function updateTeacher(
  id: string,
  changes: Partial<TeacherFormValues>,
): Promise<Teacher | null> {
  if (!UUID.test(id)) return null;
  const [row] = await db
    .update(teachers)
    .set({ ...toColumns(changes), updatedAt: new Date() })
    .where(eq(teachers.id, id))
    .returning();
  return row ? toTeacher(row) : null;
}

/** Removes a profile for good. Nothing else points at teachers. */
export async function deleteTeacher(id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const rows = await db.delete(teachers).where(eq(teachers.id, id)).returning({ id: teachers.id });
  return rows.length > 0;
}
