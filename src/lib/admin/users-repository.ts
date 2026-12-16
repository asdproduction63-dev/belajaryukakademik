import "server-only";

import { asc, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { courses, enrollments, users } from "@/db/schema";

import {
  USERS_PAGE_SIZE,
  type AdminUserList,
  type UserListQuery,
} from "./users";

/** LIKE escape character; "!" avoids backslash escaping in both JS and SQL. */
const LIKE_ESCAPE = "!";
const likePattern = (text: string) => `%${text.replace(/[!%_]/g, (ch) => LIKE_ESCAPE + ch)}%`;

function searchCondition(q: string): SQL | undefined {
  if (!q) return undefined;
  const pattern = likePattern(q);
  const like = (column: SQL) => sql`${column} ilike ${pattern} escape ${LIKE_ESCAPE}`;
  return or(like(sql`${users.name}`), like(sql`${users.email}`));
}

/**
 * Registered accounts for the admin list, newest first, searched by name or
 * email, with the courses each one can open. Never the password hash: that
 * lives in accounts, which this query does not touch.
 */
export async function listAdminUsers(query: UserListQuery): Promise<AdminUserList> {
  const search = searchCondition(query.q);

  const [grouped, rows] = await Promise.all([
    db
      .select({ role: users.role, n: sql<number>`count(*)::int` })
      .from(users)
      .where(search)
      .groupBy(users.role),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        emailVerified: users.emailVerified,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(search)
      .orderBy(desc(users.createdAt), asc(users.id))
      .limit(USERS_PAGE_SIZE)
      .offset((query.page - 1) * USERS_PAGE_SIZE),
  ]);

  const counts = { all: 0, student: 0, admin: 0 };
  for (const group of grouped) {
    counts[group.role] = group.n;
    counts.all += group.n;
  }

  const ids = rows.map((row) => row.id);
  const access = ids.length
    ? await db
        .select({
          userId: enrollments.userId,
          courseId: courses.id,
          title: courses.title,
          slug: courses.slug,
        })
        .from(enrollments)
        .innerJoin(courses, eq(courses.id, enrollments.courseId))
        .where(inArray(enrollments.userId, ids))
        .orderBy(asc(enrollments.enrolledAt))
    : [];

  const byUser = new Map<string, { id: string; title: string; slug: string }[]>();
  for (const row of access) {
    const list = byUser.get(row.userId) ?? [];
    list.push({ id: row.courseId, title: row.title, slug: row.slug });
    byUser.set(row.userId, list);
  }

  return {
    items: rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      courses: byUser.get(row.id) ?? [],
    })),
    counts,
    page: query.page,
    pageCount: Math.max(1, Math.ceil(counts.all / USERS_PAGE_SIZE)),
  };
}
