import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";

import { SignUpSchema } from "./schemas";

const DAY = 60 * 60 * 24;

/**
 * Accounts, sign-in, and sessions (PRD feature 5) with Better Auth, stored in
 * the users/sessions/accounts/verifications tables. Mounted at /api/auth/*.
 * BETTER_AUTH_SECRET signs the session cookie; BETTER_AUTH_URL is the public
 * origin (it is read from the request when unset).
 */
export const auth = betterAuth({
  appName: "BelajarYuk Akademik",
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: { users, sessions, accounts, verifications },
  }),
  // The dev server is opened as localhost or 127.0.0.1; both may post forms.
  trustedOrigins:
    process.env.NODE_ENV === "development"
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : [],
  emailAndPassword: {
    enabled: true,
    // Same limits as SignUpSchema, so the form and the server agree.
    minPasswordLength: 8,
    maxPasswordLength: 72,
    // PRD: register, then carry on to checkout without a second step.
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      // Never taken from a request: an admin is made by a script or an admin.
      role: { type: "string", required: false, defaultValue: "student", input: false },
    },
  },
  session: {
    expiresIn: 30 * DAY,
    // Sliding: an active student is not signed out mid-course.
    updateAge: DAY,
  },
  hooks: {
    // Sign-up gets the same checks as the form (name length, a letter and a
    // digit in the password) before Better Auth creates anything.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const parsed = SignUpSchema.safeParse(ctx.body);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        throw new APIError("BAD_REQUEST", {
          code: "VALIDATION_FAILED",
          message: issue?.message ?? "Data pendaftaran belum benar.",
          field: issue?.path[0],
        });
      }
    }),
  },
  // Lets server actions set the session cookie; keep it last.
  plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
