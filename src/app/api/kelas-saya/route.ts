import { getSessionUser } from "@/lib/auth/session";
import {
  getMyCourses,
  groupByLevel,
  type MyCourse,
} from "@/lib/learning/my-courses";
import { routes } from "@/lib/routes";

function toJson(item: MyCourse) {
  const { course } = item;
  return {
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      level: course.level,
      subject: course.subject,
      thumbnailUrl: course.thumbnailUrl,
      lessonCount: course.lessonCount,
    },
    purchasedAt: new Date(item.purchasedAt).toISOString(),
    completedLessons: item.completedLessons,
    nextLesson: item.nextLesson,
    isNew: item.isNew,
    learnUrl: routes.learn(course.slug),
  };
}

/**
 * GET /api/kelas-saya[?baru=<slug>] — the signed-in user's courses. Every
 * enrollment is active (access does not expire). `courses` is newest purchase
 * first; `groups` is the same list by level, SD → SMA,
 * each split again by subject. `baru` marks a
 * just-bought course, only if the user really owns it.
 */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk dulu untuk melihat kelasmu",
        signInUrl: routes.signInThen(routes.myCourses),
      },
      { status: 401 },
    );
  }

  const baru = new URL(request.url).searchParams.get("baru") ?? undefined;
  const mine = await getMyCourses(user.id, { newSlug: baru });

  return Response.json(
    {
      total: mine.length,
      courses: mine.map(toJson),
      groups: groupByLevel(mine).map((group) => ({
        level: group.level,
        courses: group.courses.map(toJson),
        subjects: group.subjects.map((sub) => ({
          subject: sub.subject,
          courses: sub.courses.map(toJson),
        })),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
