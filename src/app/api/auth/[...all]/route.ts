import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth/auth";

/**
 * Better Auth's endpoints, e.g. POST /api/auth/sign-up/email (registration),
 * POST /api/auth/sign-in/email, POST /api/auth/sign-out, GET /api/auth/get-session.
 */
export const { GET, POST } = toNextJsHandler(auth);
