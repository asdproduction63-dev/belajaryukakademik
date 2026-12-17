import { hashPassword } from "better-auth/crypto";
import { and, eq, ne } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import { accounts, loginLocks, sessions, users } from "../../db/schema";

/**
 * Replaces an account's password, unlocks it, and signs it out everywhere
 * (except `keepSessionId`). False when the account does not exist. Takes the
 * database as an argument because scripts/reset-password.ts uses it too.
 */
export async function setPassword<T extends Record<string, unknown>>(
  db: NodePgDatabase<T>,
  userId: string,
  newPassword: string,
  keepSessionId?: string,
): Promise<boolean> {
  const password = await hashPassword(newPassword);
  return db.transaction(async (tx) => {
    const [user] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId));
    if (!user) return false;

    const updated = await tx
      .update(accounts)
      .set({ password, updatedAt: new Date() })
      .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "credential")))
      .returning({ id: accounts.id });
    if (updated.length === 0) {
      await tx.insert(accounts).values({
        id: crypto.randomUUID(),
        userId,
        accountId: userId,
        providerId: "credential",
        password,
      });
    }
    await tx.delete(loginLocks).where(eq(loginLocks.userId, userId));
    await tx
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), keepSessionId ? ne(sessions.id, keepSessionId) : undefined));
    return true;
  });
}
