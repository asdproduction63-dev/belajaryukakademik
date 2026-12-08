import { withLockStatus } from "@/lib/courses/access";
import {
  findPreviewLessonMaterial,
  findPublishedCourseBySlug,
  listLessonOutline,
} from "@/lib/courses/repository";
import { getSessionUser } from "@/lib/auth/session";
import { findOwnedLessonMaterial } from "@/lib/learning/access";
import { getClassroom } from "@/lib/learning/classroom";
import { routes } from "@/lib/routes";

/**
 * GET /api/courses/:slug/lessons/:order — material of one lesson (video URL + text):
 * free previews for everyone, every lesson for the course's owner. prev/next link
 * the neighbouring lessons the caller may open. For the owner, `progress` holds
 * whether this lesson is done, the course counts, and where to PUT a change.
 * 404: unknown course, draft, or no lesson at that position.
 * 403: the lesson exists but is locked; the body says how to unlock it, without material.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/courses/[slug]/lessons/[order]">,
) {
  const { slug, order } = await ctx.params;
  const notFound = () =>
    Response.json({ error: "Materi tidak ditemukan" }, { status: 404 });

  if (!/^[a-z0-9-]{1,120}$/.test(slug) || !/^[1-9][0-9]{0,3}$/.test(order))
    return notFound();
  const course = await findPublishedCourseBySlug(slug);
  if (!course) return notFound();

  const user = await getSessionUser();
  const classroom = user ? await getClassroom(user.id, course.slug) : null;
  const owned = classroom !== null;
  const outline = withLockStatus(
    course.slug,
    classroom?.lessons ?? (await listLessonOutline(course.id)),
    { owned },
  );
  const lesson = outline.find((item) => item.orderIndex === Number(order));
  if (!lesson) return notFound();

  if (lesson.locked) {
    return Response.json(
      {
        error: "Materi ini terbuka setelah kamu membeli kelas",
        lockReason: lesson.lockReason,
        lesson: {
          id: lesson.id,
          title: lesson.title,
          orderIndex: lesson.orderIndex,
        },
        course: {
          slug: course.slug,
          title: course.title,
          price: course.price,
          currency: "IDR",
        },
        courseUrl: routes.course(course.slug),
        previewUrl: routes.preview(course.slug),
      },
      { status: 403 },
    );
  }

  // Owners: the query re-checks access itself. Everyone else only ever reaches
  // preview material: that query checks is_preview.
  const material =
    owned && user
      ? await findOwnedLessonMaterial(user.id, course.id, lesson.orderIndex)
      : await findPreviewLessonMaterial(course.id, lesson.orderIndex);
  if (!material) return notFound(); // Changed between the two reads.

  const previews = outline.filter((item) => !item.locked);
  const position = previews.findIndex((item) => item.id === lesson.id);
  const link = (item: (typeof previews)[number] | undefined) =>
    item
      ? { orderIndex: item.orderIndex, title: item.title, url: item.url }
      : null;

  const done = classroom?.lessons.find((item) => item.id === lesson.id);
  const progress = classroom &&
    done && {
      done: done.done,
      completedAt: done.completedAt
        ? new Date(done.completedAt).toISOString()
        : null,
      completedLessons: classroom.completedLessons,
      totalLessons: classroom.lessons.length,
      markUrl: `/api/kelas-saya/${course.slug}/progres/${lesson.orderIndex}`,
    };

  return Response.json(
    {
      course: {
        slug: course.slug,
        title: course.title,
        price: course.price,
        currency: "IDR",
      },
      total: outline.length,
      lesson: {
        ...material,
        kind: material.videoUrl ? "video" : "text",
        isPreview: lesson.isPreview,
      },
      owned,
      progress,
      prev: link(previews[position - 1]),
      next: link(previews[position + 1]),
    },
    {
      // Owners get full material and their progress: never cache it.
      headers: { "Cache-Control": user ? "private, no-store" : "no-store" },
    },
  );
}
