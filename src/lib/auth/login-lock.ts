import "server-only";

import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";

import { db } from "@/db";
import { loginLocks, users } from "@/db/schema";

import { MAX_SIGN_IN_ATTEMPTS } from "./password";

const byEmail = (email: string) => eq(users.email, email.trim().toLowerCase());

/**
 * Counts a sign-in attempt before its password is checked, so guesses sent at
 * the same time cannot get past the limit. False when the account is locked.
 * An unknown email is let through: it gets the usual "wrong" answer.
 */
export async function takeSignInAttempt(email: string): Promise<boolean> {
  const [user] = await db.select({ id: users.id }).from(users).where(byEmail(email)).limit(1);
  if (!user) return true;
  const taken = await db
    .insert(loginLocks)
    .values({ userId: user.id, attempts: 1 })
    .onConflictDoUpdate({
      target: loginLocks.userId,
      set: {
        attempts: sql`${loginLocks.attempts} + 1`,
        lockedAt: sql`case when ${loginLocks.attempts} + 1 >= ${MAX_SIGN_IN_ATTEMPTS} then now() end`,
      },
      setWhere: isNull(loginLocks.lockedAt),
    })
    .returning({ userId: loginLocks.userId });
  return taken.length > 0;
}

export async function isLocked(email: string): Promise<boolean> {
  const rows = await db
    .select({ userId: loginLocks.userId })
    .from(loginLocks)
    .innerJoin(users, eq(users.id, loginLocks.userId))
    .where(and(byEmail(email), isNotNull(loginLocks.lockedAt)))
    .limit(1);
  return rows.length > 0;
}

/** A correct password starts the count over. */
export async function clearSignInAttempts(userId: string): Promise<void> {
  await db.delete(loginLocks).where(eq(loginLocks.userId, userId));
}
