import "server-only";

import { and, count, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { enrollments, orders, users } from "@/db/schema";
import { enrollmentOrderJoin, grantsAccess } from "@/lib/learning/access-rule";

/** The numbers on the profile tab of /akun. */
export type AccountSummary = {
  /** ISO timestamp of sign-up. */
  joinedAt: string;
  /** Courses the user can open now (same rule as the classroom). */
  ownedCourses: number;
  /** Every order, in any status. */
  transactions: number;
  /** Pending orders that can still be paid. */
  pendingPayments: number;
};

/** Counts for the account page, read in parallel; null when the user is gone. */
export async function getAccountSummary(
  userId: string,
  now = Date.now(),
): Promise<AccountSummary | null> {
  const [[user], [owned], [all], [pending]] = await Promise.all([
    db.select({ createdAt: users.createdAt }).from(users).where(eq(users.id, userId)).limit(1),
    db
      .select({ n: count() })
      .from(enrollments)
      .leftJoin(orders, enrollmentOrderJoin)
      .where(and(eq(enrollments.userId, userId), grantsAccess)),
    db.select({ n: count() }).from(orders).where(eq(orders.userId, userId)),
    db
      .select({ n: count() })
      .from(orders)
      .where(
        and(
          eq(orders.userId, userId),
          eq(orders.status, "pending"),
          gt(orders.expiresAt, new Date(now)),
        ),
      ),
  ]);
  if (!user) return null;
  return {
    joinedAt: user.createdAt.toISOString(),
    ownedCourses: owned?.n ?? 0,
    transactions: all?.n ?? 0,
    pendingPayments: pending?.n ?? 0,
  };
}
