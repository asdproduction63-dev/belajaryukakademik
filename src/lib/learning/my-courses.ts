import "server-only";

import {
  listCoursesByIds,
  type PublicLessonOutline,
} from "@/lib/courses/repository";
import {
  LEVELS,
  SUBJECTS,
  type Course,
  type Level,
  type Subject,
} from "@/lib/courses/types";
import { listEnrollments } from "@/lib/payments/orders";

import { getCourseProgress, type CourseProgress } from "./progress";

export type NextLesson = Pick<
  PublicLessonOutline,
  "orderIndex" | "title" | "kind"
>;

export type MyCourse = {
  course: Course;
  /** The enrollment that grants access; progress hangs off it. */
  enrollmentId: string;
  purchasedAt: number;
  completedLessons: number;
  /** First lesson not done yet; null when every lesson is done or there are none. */
  nextLesson: NextLesson | null;
  /** Just bought: arrived here from a successful payment. */
  isNew: boolean;
};

type Enrollment = Awaited<ReturnType<typeof listEnrollments>>[number];

/** One owned course with its progress, as Kelas Saya and the classroom show it. */
export function toMyCourse(
  enrollment: Enrollment,
  course: Course,
  progress: CourseProgress,
  newSlug?: string,
): MyCourse {
  const next = progress.nextLesson;
  return {
    course,
    enrollmentId: enrollment.enrollmentId,
    purchasedAt: enrollment.enrolledAt,
    completedLessons: progress.completedLessons,
    nextLesson: next
      ? { orderIndex: next.orderIndex, title: next.title, kind: next.kind }
      : null,
    isNew: enrollment.slug === newSlug,
  };
}

/**
 * Courses the user owns, newest purchase first. `newSlug` (from a successful payment)
 * only highlights a course the user really owns; it never adds one.
 */
export async function getMyCourses(
  userId: string,
  { newSlug }: { newSlug?: string } = {},
): Promise<MyCourse[]> {
  const owned = await listEnrollments(userId);
  const byId = new Map(
    (await listCoursesByIds(owned.map((item) => item.courseId))).map(
      (course) => [course.id, course],
    ),
  );
  const mine = await Promise.all(
    owned.map(async (enrollment) => {
      const course = byId.get(enrollment.courseId);
      if (!course) return null;
      const progress = await getCourseProgress(
        enrollment.enrollmentId,
        course.id,
      );
      return toMyCourse(enrollment, course, progress, newSlug);
    }),
  );
  return mine
    .filter((item): item is MyCourse => item !== null)
    .sort((a, b) => b.purchasedAt - a.purchasedAt);
}

export type SubjectGroup = { subject: Subject; courses: MyCourse[] };
export type LevelGroup = {
  level: Level;
  courses: MyCourse[];
  subjects: SubjectGroup[];
};

/**
 * PRD: "Kelas Saya" groups courses by school level (SD → SMA), then by subject
 * in catalog order. Within a group the newest purchase stays first.
 */
export function groupByLevel(courses: MyCourse[]): LevelGroup[] {
  return LEVELS.map((level) => {
    const inLevel = courses.filter((item) => item.course.level === level);
    return {
      level,
      courses: inLevel,
      subjects: SUBJECTS.map((subject) => ({
        subject,
        courses: inLevel.filter((item) => item.course.subject === subject),
      })).filter((group) => group.courses.length > 0),
    };
  }).filter((group) => group.courses.length > 0);
}
