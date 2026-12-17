import "server-only";

import { hashPassword } from "better-auth/crypto";
import { asc, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { accounts, courses, enrollments, loginLocks, users, type UserRole } from "@/db/schema";

import type { CreateUserInput } from "./user-schema";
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
 * Registered accounts for the admin list, locked ones first and then newest, searched by name or
 * email, with the courses each one can open. Never the password hash: that
 * lives in accounts, which this query does not touch.
 */
export async function listAdminUsers(query: UserListQuery): Promise<AdminUserList> {
  const search = searchCondition(query.q);

  const [grouped, rows] = await Promise.all([
    db
      .select({ role: users.role, n: sql<number>`count(*)::int`, locked: sql<number>`count(${loginLocks.lockedAt})::int` })
      .from(users)
      .leftJoin(loginLocks, eq(loginLocks.userId, users.id))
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
        locked: sql<boolean>`${loginLocks.lockedAt} is not null`,
      })
      .from(users)
      .leftJoin(loginLocks, eq(loginLocks.userId, users.id))
      .where(search)
      .orderBy(desc(sql`${loginLocks.lockedAt} is not null`), desc(users.createdAt), asc(users.id))
      .limit(USERS_PAGE_SIZE)
      .offset((query.page - 1) * USERS_PAGE_SIZE),
  ]);

  const counts = { all: 0, student: 0, guru: 0, admin: 0 };
  let lockedCount = 0;
  for (const group of grouped) {
    lockedCount += group.locked;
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
    lockedCount,
    page: query.page,
    pageCount: Math.max(1, Math.ceil(counts.all / USERS_PAGE_SIZE)),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

export type NewUserResult =
  | { ok: true; user: { id: string; name: string; email: string; role: UserRole } }
  | { ok: false; field: "email"; error: string };

/**
 * An account made by an admin: a users row plus the credential login Better
 * Auth expects, hashed the same way as sign-up. The admin stays signed in:
 * this creates the rows directly instead of going through the sign-up route.
 */
export async function createUserAccount(input: CreateUserInput): Promise<NewUserResult> {
  // The schema already trims and lowercases the email.
  const email = input.email;
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing) return { ok: false, field: "email", error: "Email ini sudah terdaftar." };

  const id = crypto.randomUUID();
  const password = await hashPassword(input.password);

  try {
    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id,
        name: input.name,
        email,
        emailVerified: true,
        role: input.role,
      });
      await tx.insert(accounts).values({
        id: crypto.randomUUID(),
        userId: id,
        accountId: id,
        providerId: "credential",
        password,
      });
    });
  } catch (error) {
    // Two admins adding the same email at once: the unique index decides.
    if (isUniqueViolation(error)) {
      return { ok: false, field: "email", error: "Email ini sudah terdaftar." };
    }
    throw error;
  }

  return { ok: true, user: { id, name: input.name, email, role: input.role } };
}

/** Sets an account's role; false when the account does not exist. */
export async function updateUserRole(id: string, role: UserRole): Promise<boolean> {
  const rows = await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning({ id: users.id });
  return rows.length > 0;
}
