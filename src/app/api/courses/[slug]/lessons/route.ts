import { getSessionUser } from "@/lib/auth/session";
import { withLockStatus } from "@/lib/courses/access";
import {
  findPublishedCourseBySlug,
  listLessonOutline,
} from "@/lib/courses/repository";
import { getClassroom } from "@/lib/learning/classroom";
import { routes } from "@/lib/routes";

/**
 * GET /api/courses/:slug/lessons — the ordered meeting list of a published course, each
 * with its lock status (`locked`, `lockReason`, `url` for open lessons).
 * For the signed-in owner each lesson also carries `done` and `completedAt`, and
 * `progress` summarises the course (counts, percent, next lesson); for everyone
 * else `progress` is null. Outline only: video URLs and text content never appear here.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/courses/[slug]/lessons">,
) {
  const { slug } = await ctx.params;
  const course = /^[a-z0-9-]{1,120}$/.test(slug)
    ? await findPublishedCourseBySlug(slug)
    : null;
  if (!course) {
    return Response.json({ error: "Kelas tidak ditemukan" }, { status: 404 });
  }

  const user = await getSessionUser();
  const classroom = user ? await getClassroom(user.id, course.slug) : null;
  const owned = classroom !== null;
  const outline = classroom?.lessons ?? (await listLessonOutline(course.id));
  const doneById = new Map(
    (classroom?.lessons ?? []).map((lesson) => [lesson.id, lesson]),
  );

  const items = withLockStatus(course.slug, outline, { owned }).map(
    (lesson) => {
      // Rebuilt field by field: the outline from the classroom carries progress
      // fields that only owners should see.
      const base = {
        id: lesson.id,
        title: lesson.title,
        orderIndex: lesson.orderIndex,
        kind: lesson.kind,
        isPreview: lesson.isPreview,
        locked: lesson.locked,
        lockReason: lesson.lockReason,
        url: lesson.url,
      };
      const progress = doneById.get(lesson.id);
      return progress
        ? {
            ...base,
            done: progress.done,
            completedAt: progress.completedAt
              ? new Date(progress.completedAt).toISOString()
              : null,
          }
        : base;
    },
  );

  const total = items.length;
  const progress = classroom && {
    completedLessons: classroom.completedLessons,
    totalLessons: total,
    percent:
      total > 0 ? Math.round((classroom.completedLessons / total) * 100) : 0,
    finished: total > 0 && classroom.completedLessons >= total,
    nextLesson: classroom.nextLesson && {
      ...classroom.nextLesson,
      url: routes.learnLesson(course.slug, classroom.nextLesson.orderIndex),
    },
  };

  return Response.json(
    {
      course: { id: course.id, slug: course.slug, title: course.title },
      owned,
      total,
      previewCount: items.filter((lesson) => lesson.isPreview).length,
      lockedCount: items.filter((lesson) => lesson.locked).length,
      progress,
      items,
    },
    // Per-user once signed in: never cache a response that names progress.
    { headers: { "Cache-Control": user ? "private, no-store" : "no-store" } },
  );
}
