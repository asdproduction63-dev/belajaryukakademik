import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import type { UserRole } from "@/db/schema";

import { auth } from "./auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

/**
 * Who is signed in, from the session cookie (Better Auth); null when signed
 * out or the session expired. Read once per request: the header, the page and
 * its helpers all ask.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, role } = session.user;
  return { id, name, email, role: role === "admin" ? "admin" : "student" };
});
