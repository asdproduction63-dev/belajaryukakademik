import "server-only";

import {
  findPublishedCourseBySlug,
  listCoursesByIds,
  listLessonOutline,
  type PreviewLessonMaterial,
} from "@/lib/courses/repository";
import type { Course } from "@/lib/courses/types";
import { getCertificateStatus } from "@/lib/certificates/issue";
import { listEnrollments } from "@/lib/payments/orders";
import { listQuizSummaries } from "@/lib/quiz/repository";
import type { QuizSummary } from "@/lib/quiz/types";

import { findOwnedLessonMaterial } from "./access";
import { listMeetingLinks } from "./meeting-links";
import { toMyCourse, type MyCourse } from "./my-courses";
import { getCourseProgress, type LessonWithProgress } from "./progress";

export type ClassroomLesson = LessonWithProgress;

export type Classroom = MyCourse & {
  lessons: ClassroomLesson[];
  /** Published quizzes in lesson order, with this student's results. */
  quizzes: QuizSummary[];
};

/**
 * One owned course with every lesson and which are done; null when the user
 * has no access (see access-rule.ts). Ownership comes from the enrollment, so
 * a course taken off the catalog stays open to the people who bought it.
 */
export async function getClassroom(
  userId: string,
  slug: string,
): Promise<Classroom | null> {
  const enrollment = (await listEnrollments(userId)).find(
    (item) => item.slug === slug,
  );
  if (!enrollment) return null;
  const [[course], progress, links, quizzes] = await Promise.all([
    listCoursesByIds([enrollment.courseId]),
    getCourseProgress(enrollment.enrollmentId, enrollment.courseId),
    listMeetingLinks([enrollment.courseId]),
    listQuizSummaries(enrollment.enrollmentId, enrollment.courseId),
  ]);
  if (!course) return null;
  const certificate = await getCertificateStatus(enrollment.enrollmentId, progress, quizzes);
  return {
    ...toMyCourse(enrollment, course, progress, { certificate, links, now: Date.now() }),
    lessons: progress.lessons,
    quizzes,
  };
}

/**
 * What the locked classroom may show a visitor without access: the public
 * course and whether it has free lessons. Null for a course not on sale.
 */
export async function getLockedClassroom(
  slug: string,
): Promise<{ course: Course; hasPreviews: boolean } | null> {
  const course = await findPublishedCourseBySlug(slug);
  if (!course) return null;
  const outline = await listLessonOutline(course.id);
  return { course, hasPreviews: outline.some((lesson) => lesson.isPreview) };
}

export type ClassroomLessonView = {
  classroom: Classroom;
  lesson: ClassroomLesson;
  material: PreviewLessonMaterial;
  prev: ClassroomLesson | null;
  next: ClassroomLesson | null;
};

/**
 * One lesson of a classroom with its full material and neighbours; null when
 * the lesson does not exist. The material query checks access itself, so it
 * stays closed even if the classroom came from somewhere else.
 */
export async function getClassroomLesson(
  userId: string,
  classroom: Classroom,
  order: number,
): Promise<ClassroomLessonView | null> {
  const index = classroom.lessons.findIndex(
    (lesson) => lesson.orderIndex === order,
  );
  if (index < 0) return null;
  const material = await findOwnedLessonMaterial(
    userId,
    classroom.course.id,
    order,
  );
  if (!material) return null;
  return {
    classroom,
    lesson: classroom.lessons[index],
    material,
    prev: classroom.lessons[index - 1] ?? null,
    next: classroom.lessons[index + 1] ?? null,
  };
}
