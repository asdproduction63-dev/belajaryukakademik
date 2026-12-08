import { routes } from "@/lib/routes";

import type { PublicLessonOutline } from "./repository";

/** Why a lesson is closed; null when it is open. */
export type LockReason = "purchase_required";

export type LessonWithAccess = PublicLessonOutline & {
  locked: boolean;
  lockReason: LockReason | null;
  /** Where an open lesson is read; null while locked. */
  url: string | null;
};

/**
 * Lock status per lesson: free previews are open to everyone, the rest only to owners.
 * `owned` comes from hasCourseAccess (an enrollment for this user and course).
 */
export function withLockStatus(
  slug: string,
  lessons: PublicLessonOutline[],
  { owned = false }: { owned?: boolean } = {},
): LessonWithAccess[] {
  return lessons.map((lesson) => {
    const open = owned || lesson.isPreview;
    return {
      ...lesson,
      locked: !open,
      lockReason: open ? null : "purchase_required",
      // Owners read every lesson in the classroom; others only the free previews.
      url: owned
        ? routes.learnLesson(slug, lesson.orderIndex)
        : lesson.isPreview
          ? routes.previewLesson(slug, lesson.orderIndex)
          : null,
    };
  });
}
