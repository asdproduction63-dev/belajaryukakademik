import "server-only";

import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

import type { UserRole } from "@/db/schema";

import { auth } from "./auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Profile photo URL, when the account has one. */
  image: string | null;
};

/**
 * Who is signed in, from the session cookie (Better Auth); null when signed
 * out or the session expired. Read once per request: the header, the page and
 * its helpers all ask.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Request-time only: the session lookup hits the database, which reads the clock.
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, role, image } = session.user;
  const knownRole = role === "admin" || role === "guru" ? role : "student";
  return { id, name, email, role: knownRole, image: image ?? null };
});
