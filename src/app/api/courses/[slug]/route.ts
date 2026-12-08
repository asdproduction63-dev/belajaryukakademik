import { withLockStatus } from "@/lib/courses/access";
import { currentUserOwnsCourse } from "@/lib/learning/access";
import {
  findPublishedCourseBySlug,
  listLessonOutline,
} from "@/lib/courses/repository";

/**
 * GET /api/courses/:slug — public detail of one published course: price (whole Rupiah)
 * and the meeting outline with lock status. Lesson material is not included; drafts and unknown slugs 404.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/courses/[slug]">,
) {
  const { slug } = await ctx.params;
  const course = /^[a-z0-9-]{1,120}$/.test(slug)
    ? await findPublishedCourseBySlug(slug)
    : null;
  if (!course) {
    return Response.json({ error: "Kelas tidak ditemukan" }, { status: 404 });
  }
  const owned = await currentUserOwnsCourse(course.id);
  const lessons = withLockStatus(
    course.slug,
    await listLessonOutline(course.id),
    { owned },
  );
  return Response.json({
    ...course,
    owned,
    currency: "IDR",
    previewCount: lessons.filter((lesson) => lesson.isPreview).length,
    lessons,
  });
}
