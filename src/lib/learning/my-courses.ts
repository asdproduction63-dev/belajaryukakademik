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
import { LIVE_ROOM, LIVE_WINDOW_MS, meetingPlatform, type MeetingPlatform } from "@/lib/meetings";
import { getCertificateStatus } from "@/lib/certificates/issue";
import { listEnrollments } from "@/lib/payments/orders";
import { listQuizSummaries } from "@/lib/quiz/repository";
import type { CertificateStatus } from "@/lib/quiz/types";
import { routes } from "@/lib/routes";

import { listMeetingLinks } from "./meeting-links";
import { getCourseProgress, type CourseProgress } from "./progress";

export type NextLesson = Pick<
  PublicLessonOutline,
  "orderIndex" | "title" | "kind"
>;

/** The next live session that still has a link to join. */
export type NextLive = {
  orderIndex: number;
  title: string;
  startsAt: number;
  /** Where to join: a Zoom or Google Meet link, or a path to the room on this site. */
  joinUrl: string;
  platform: MeetingPlatform;
};

export type LatestRecording = { orderIndex: number; title: string };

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
  /** Upcoming (or still running) live session; null when none is scheduled. */
  nextLive: NextLive | null;
  /** The recording of the latest meeting, by course order; null before the first. */
  latestRecording: LatestRecording | null;
  recordingCount: number;
  certificate: CertificateStatus;
};

/** Live and recording state of a course, from its lessons and their owner-only links. */
function meetingState(
  slug: string,
  progress: CourseProgress,
  links: Map<string, string>,
  now: number,
): Pick<MyCourse, "nextLive" | "latestRecording" | "recordingCount"> {
  let nextLive: NextLive | null = null;
  for (const lesson of progress.lessons) {
    const url = links.get(lesson.id);
    const platform = url ? meetingPlatform(url) : null;
    if (!url || !platform || lesson.startsAt === null) continue;
    if (lesson.startsAt + LIVE_WINDOW_MS < now) continue;
    if (!nextLive || lesson.startsAt < nextLive.startsAt) {
      nextLive = {
        orderIndex: lesson.orderIndex,
        title: lesson.title,
        startsAt: lesson.startsAt,
        joinUrl: url === LIVE_ROOM ? routes.liveRoom(slug, lesson.orderIndex) : url,
        platform,
      };
    }
  }
  const recordings = progress.lessons.filter((lesson) => lesson.kind === "video");
  const latest = recordings.at(-1);
  return {
    nextLive,
    latestRecording: latest ? { orderIndex: latest.orderIndex, title: latest.title } : null,
    recordingCount: recordings.length,
  };
}

type Enrollment = Awaited<ReturnType<typeof listEnrollments>>[number];

/** One owned course with its progress, as Kelas Saya and the classroom show it. */
export function toMyCourse(
  enrollment: Enrollment,
  course: Course,
  progress: CourseProgress,
  {
    certificate,
    newSlug,
    links = new Map(),
    now,
  }: { certificate: CertificateStatus; newSlug?: string; links?: Map<string, string>; now: number },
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
    certificate,
    ...meetingState(course.slug, progress, links, now),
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
  const now = Date.now();
  const links = await listMeetingLinks(owned.map((item) => item.courseId));
  const byId = new Map(
    (await listCoursesByIds(owned.map((item) => item.courseId))).map(
      (course) => [course.id, course],
    ),
  );
  const mine = await Promise.all(
    owned.map(async (enrollment) => {
      const course = byId.get(enrollment.courseId);
      if (!course) return null;
      const [progress, quizzes] = await Promise.all([
        getCourseProgress(enrollment.enrollmentId, course.id),
        listQuizSummaries(enrollment.enrollmentId, course.id),
      ]);
      const certificate = await getCertificateStatus(enrollment.enrollmentId, progress, quizzes);
      return toMyCourse(enrollment, course, progress, { certificate, newSlug, links, now });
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
