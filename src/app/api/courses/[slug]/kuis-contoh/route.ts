import { randomUUID } from "node:crypto";

import { cookies } from "next/headers";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth/session";
import { readJsonBody } from "@/lib/http";
import type { SampleQuizResponse } from "@/lib/quiz/client";
import { submitSampleQuiz } from "@/lib/quiz/repository";
import { SubmitQuizSchema } from "@/lib/quiz/schema";

const GUEST_COOKIE = "kuis_tamu";

const ERRORS = {
  no_sample: { status: 404, error: "Kuis contoh kelas ini sedang tidak tersedia" },
  stale: { status: 409, error: "Kuis ini baru saja diperbarui pengajar. Muat ulang halaman untuk mengerjakan versi terbarunya." },
} as const;

/**
 * POST /api/courses/:slug/kuis-contoh with `{ "answers": { questionId: optionId } }`.
 * Open to everyone. A visitor's attempts are tied together by a random cookie
 * that identifies nobody; a signed-in user's attempts are stored under the user.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/courses/[slug]/kuis-contoh">) {
  const { slug } = await ctx.params;
  const body = await readJsonBody(request, SubmitQuizSchema);
  if ("response" in body) return body.response;

  const [user, jar] = await Promise.all([getSessionUser(), cookies()]);
  const known = z.uuid().safeParse(jar.get(GUEST_COOKIE)?.value);
  const guestToken = known.success ? known.data : randomUUID();

  const submitted = await submitSampleQuiz({
    slug,
    answers: body.data.answers,
    owner: user ? { userId: user.id } : { guestToken },
  });
  if (!submitted.ok) {
    const { status, error } = ERRORS[submitted.reason];
    return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
  }
  if (!user && !known.success) {
    jar.set(GUEST_COOKIE, guestToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  const response: SampleQuizResponse = { result: submitted.result };
  return Response.json(response, { headers: { "Cache-Control": "no-store" } });
}
