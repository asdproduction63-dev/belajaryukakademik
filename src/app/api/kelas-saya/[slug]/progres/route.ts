import { getSessionUser } from "@/lib/auth/session";
import { getClassroom } from "@/lib/learning/classroom";
import { routes } from "@/lib/routes";

/**
 * GET /api/kelas-saya/:slug/progres — the signed-in user's progress in one
 * course they own: counts, the next lesson to study, and every lesson with
 * `done` and `completedAt`. 401 when signed out; 404 when the course is not
 * theirs (same answer as an unknown slug, so ownership is not revealed).
 * Outline only: lesson material is served by the lesson endpoints.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/kelas-saya/[slug]/progres">,
) {
  const { slug } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk dulu untuk melihat progres belajarmu",
        signInUrl: routes.signInThen(routes.learn(slug)),
      },
      { status: 401 },
    );
  }

  const classroom = /^[a-z0-9-]{1,120}$/.test(slug)
    ? await getClassroom(user.id, slug)
    : null;
  if (!classroom) {
    return Response.json(
      { error: "Kelas ini tidak ada di Kelas Saya" },
      { status: 404 },
    );
  }

  const { course, lessons, completedLessons, nextLesson } = classroom;
  const total = lessons.length;
  return Response.json(
    {
      course: { id: course.id, slug: course.slug, title: course.title },
      completedLessons,
      totalLessons: total,
      percent: total > 0 ? Math.round((completedLessons / total) * 100) : 0,
      finished: total > 0 && completedLessons >= total,
      nextLesson: nextLesson && {
        ...nextLesson,
        url: routes.learnLesson(course.slug, nextLesson.orderIndex),
      },
      lessons: lessons.map((lesson) => ({
        id: lesson.id,
        orderIndex: lesson.orderIndex,
        title: lesson.title,
        kind: lesson.kind,
        done: lesson.done,
        completedAt: lesson.completedAt
          ? new Date(lesson.completedAt).toISOString()
          : null,
        url: routes.learnLesson(course.slug, lesson.orderIndex),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
