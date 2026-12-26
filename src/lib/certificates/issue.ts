import "server-only";

import { randomBytes } from "node:crypto";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { certificates, courses, enrollments, users } from "@/db/schema";
import { getCourseProgress, type CourseProgress } from "@/lib/learning/progress";
import { listQuizSummaries } from "@/lib/quiz/repository";
import type { CertificateStatus, QuizSummary } from "@/lib/quiz/types";

import { CODE_ALPHABET } from "./code";

/** "BY-" and 16 characters of a 32-letter alphabet: 80 random bits, no look-alikes. */
function newCode(): string {
  const letters = [...randomBytes(16)].map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");
  return `BY-${letters.match(/.{4}/g)!.join("-")}`;
}

async function findIssued(enrollmentId: string) {
  const [row] = await db
    .select({ code: certificates.certificateCode, issuedAt: certificates.issuedAt })
    .from(certificates)
    .where(eq(certificates.enrollmentId, enrollmentId))
    .limit(1);
  return row ?? null;
}

/**
 * The certificate of an enrollment, issued here the first time every lesson is
 * done and every published quiz is passed. Also called when the classroom is
 * read, because an admin hiding a quiz can complete the requirements too. A
 * course without a published quiz never issues one: a certificate is final, and
 * it would go out before the quizzes it stands for exist.
 */
export async function getCertificateStatus(
  enrollmentId: string,
  progress: CourseProgress,
  quizzes: QuizSummary[],
): Promise<CertificateStatus> {
  const passedQuizCount = quizzes.filter((quiz) => quiz.passed).length;
  const counts = { quizCount: quizzes.length, passedQuizCount };
  let issued = await findIssued(enrollmentId);
  const complete =
    progress.totalLessons > 0 &&
    progress.completedLessons === progress.totalLessons &&
    quizzes.length > 0 &&
    passedQuizCount === quizzes.length;
  if (!issued && complete) {
    const [owner] = await db
      .select({
        userId: enrollments.userId,
        courseId: enrollments.courseId,
        recipientName: users.name,
        courseTitle: courses.title,
      })
      .from(enrollments)
      .innerJoin(users, eq(users.id, enrollments.userId))
      .innerJoin(courses, eq(courses.id, enrollments.courseId))
      .where(eq(enrollments.id, enrollmentId));
    if (owner) {
      await db
        .insert(certificates)
        .values({ enrollmentId, ...owner, certificateCode: newCode(), issuedAt: new Date() })
        .onConflictDoNothing({ target: certificates.enrollmentId });
      // Read back: a request at the same moment may have issued it first.
      issued = await findIssued(enrollmentId);
    }
  }
  return { code: issued?.code ?? null, issuedAt: issued?.issuedAt.getTime() ?? null, ...counts };
}

/** Same, for a caller that has not loaded the progress yet, such as the quiz API. */
export async function refreshCertificate(enrollmentId: string, courseId: string) {
  const [progress, quizzes] = await Promise.all([
    getCourseProgress(enrollmentId, courseId),
    listQuizSummaries(enrollmentId, courseId),
  ]);
  return { progress, certificate: await getCertificateStatus(enrollmentId, progress, quizzes) };
}
