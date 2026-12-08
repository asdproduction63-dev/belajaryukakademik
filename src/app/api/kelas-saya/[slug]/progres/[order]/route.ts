import { z } from "zod";

import { getSessionUser } from "@/lib/auth/session";
import { readJsonBody } from "@/lib/http";
import { setLessonDone } from "@/lib/learning/progress";
import { routes } from "@/lib/routes";

const Body = z.object({
  done: z.boolean({ error: "done harus true atau false" }),
});

const ERRORS = {
  not_owned: { status: 404, error: "Kelas ini tidak ada di Kelas Saya" },
  lesson_not_found: { status: 404, error: "Pertemuan tidak ditemukan" },
} as const;

/**
 * PUT /api/kelas-saya/:slug/progres/:order — body `{ "done": true | false }`.
 * Marks the lesson done, or not done, for the signed-in owner. Idempotent: the
 * same request twice gives the same state, and the first completedAt is kept.
 * Answers with the lesson's state and the course's new counts. JSON only.
 */
export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/kelas-saya/[slug]/progres/[order]">,
) {
  const { slug, order } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk dulu untuk menyimpan progres belajarmu",
        signInUrl: routes.signInThen(routes.learn(slug)),
      },
      { status: 401 },
    );
  }

  const orderIndex = Number(order);
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) {
    return Response.json(ERRORS.not_owned, { status: 404 });
  }
  if (!Number.isInteger(orderIndex) || orderIndex < 1) {
    return Response.json(ERRORS.lesson_not_found, { status: 404 });
  }

  const body = await readJsonBody(request, Body);
  if ("response" in body) return body.response;

  const result = await setLessonDone({
    userId: user.id,
    slug,
    orderIndex,
    done: body.data.done,
    now: Date.now(),
  });
  if (!result.ok) {
    const { status, error } = ERRORS[result.reason];
    return Response.json({ error }, { status });
  }

  const { progress } = result;
  const total = progress.totalLessons;
  return Response.json(
    {
      lesson: {
        orderIndex,
        done: result.done,
        completedAt: result.completedAt
          ? new Date(result.completedAt).toISOString()
          : null,
      },
      completedLessons: progress.completedLessons,
      totalLessons: total,
      percent:
        total > 0 ? Math.round((progress.completedLessons / total) * 100) : 0,
      finished: total > 0 && progress.completedLessons >= total,
      nextLesson: progress.nextLesson && {
        orderIndex: progress.nextLesson.orderIndex,
        title: progress.nextLesson.title,
        url: routes.learnLesson(slug, progress.nextLesson.orderIndex),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
