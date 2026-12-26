import "server-only";

import { hashPassword } from "better-auth/crypto";
import { sql } from "drizzle-orm";

import { db } from "@/db";
import { accounts, users } from "@/db/schema";

import type { SignUpInput } from "./schemas";

/** True on a new installation: nobody has an account, so nobody can be made admin. */
export async function needsFirstAdmin(): Promise<boolean> {
  return (await db.select({ id: users.id }).from(users).limit(1)).length === 0;
}

/**
 * Creates the first account of a new installation as admin. False as soon as
 * any account exists, so this can never add an admin to a site in use.
 */
export async function createFirstAdmin(input: SignUpInput): Promise<boolean> {
  const password = await hashPassword(input.password);
  return db.transaction(async (tx) => {
    // Blocks other sign-ups until commit: two requests cannot both be first.
    await tx.execute(sql`lock table ${users} in share row exclusive mode`);
    const existing = await tx.select({ id: users.id }).from(users).limit(1);
    if (existing.length > 0) return false;
    const id = crypto.randomUUID();
    await tx.insert(users).values({ id, name: input.name, email: input.email, role: "admin" });
    await tx.insert(accounts).values({
      id: crypto.randomUUID(),
      userId: id,
      accountId: id,
      providerId: "credential",
      password,
    });
    return true;
  });
}
