import "server-only";

import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";

import { db } from "@/db";
import { courses, enrollments, lessons, quizAttempts, quizOptions, quizQuestions, quizzes } from "@/db/schema";
import { listEnrollments } from "@/lib/payments/orders";

import { gradeQuiz, toPublicQuiz, type KeyedQuiz } from "./grade";
import {
  SAMPLE_QUESTIONS,
  type PublicQuiz,
  type QuizAnswers,
  type QuizAttempt,
  type QuizResult,
  type QuizSummary,
} from "./types";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const quizHead = { id: quizzes.id, title: quizzes.title, passScore: quizzes.passScore };

/** The quiz with its questions and answer key, in order. Never pass this to a component. */
export async function withQuestions(
  conn: typeof db | Tx,
  quiz: Pick<KeyedQuiz, "id" | "title" | "passScore">,
): Promise<KeyedQuiz> {
  const rows = await conn
    .select({ question: quizQuestions, option: quizOptions })
    .from(quizQuestions)
    .innerJoin(quizOptions, eq(quizOptions.questionId, quizQuestions.id))
    .where(eq(quizQuestions.quizId, quiz.id))
    .orderBy(asc(quizQuestions.orderIndex), asc(quizQuestions.id), asc(quizOptions.orderIndex));
  const questions = new Map<string, KeyedQuiz["questions"][number]>();
  for (const { question, option } of rows) {
    const entry = questions.get(question.id) ?? {
      id: question.id,
      prompt: question.prompt,
      explanation: question.explanation,
      options: [],
    };
    entry.options.push({ id: option.id, label: option.label, text: option.text, isCorrect: option.isCorrect });
    questions.set(question.id, entry);
  }
  return { ...quiz, questions: [...questions.values()] };
}

type OwnedFailure = { ok: false; reason: "not_owned" | "lesson_not_found" | "no_quiz" };

/** The published quiz of a lesson, through an enrollment that grants access. */
async function findOwnedQuiz(userId: string, slug: string, order: number) {
  const enrollment = (await listEnrollments(userId)).find((item) => item.slug === slug);
  if (!enrollment) return { ok: false, reason: "not_owned" } satisfies OwnedFailure;
  if (!Number.isInteger(order) || order < 1 || order > 100_000) {
    return { ok: false, reason: "lesson_not_found" } satisfies OwnedFailure;
  }
  const [row] = await db
    .select({ quiz: quizHead, isPublished: quizzes.isPublished })
    .from(lessons)
    .leftJoin(quizzes, eq(quizzes.lessonId, lessons.id))
    .where(and(eq(lessons.courseId, enrollment.courseId), eq(lessons.orderIndex, order)))
    .limit(1);
  if (!row) return { ok: false, reason: "lesson_not_found" } satisfies OwnedFailure;
  if (!row.quiz || !row.isPublished) return { ok: false, reason: "no_quiz" } satisfies OwnedFailure;
  return { ok: true as const, enrollment, quiz: row.quiz };
}

export type OwnedQuizView = { ok: true; quiz: PublicQuiz; attempts: QuizAttempt[] } | OwnedFailure;

/** The quiz page of an owned lesson: questions without the key, and earlier attempts, newest first. */
export async function getOwnedQuiz(userId: string, slug: string, order: number): Promise<OwnedQuizView> {
  const found = await findOwnedQuiz(userId, slug, order);
  if (!found.ok) return found;
  const [quiz, attempts] = await Promise.all([
    withQuestions(db, found.quiz),
    db
      .select({
        attemptNumber: quizAttempts.attemptNumber,
        score: quizAttempts.score,
        passed: quizAttempts.passed,
      })
      .from(quizAttempts)
      .where(
        and(eq(quizAttempts.quizId, found.quiz.id), eq(quizAttempts.enrollmentId, found.enrollment.enrollmentId)),
      )
      .orderBy(desc(quizAttempts.attemptNumber)),
  ]);
  return { ok: true, quiz: toPublicQuiz(quiz), attempts };
}

export type SubmitOwnedResult =
  | { ok: true; result: QuizResult; enrollmentId: string; courseId: string }
  | OwnedFailure
  | { ok: false; reason: "stale" };

/** Grades and stores one attempt of an owned lesson's quiz. Attempts are unlimited. */
export async function submitOwnedQuiz({
  userId,
  slug,
  order,
  answers,
}: {
  userId: string;
  slug: string;
  order: number;
  answers: QuizAnswers;
}): Promise<SubmitOwnedResult> {
  const found = await findOwnedQuiz(userId, slug, order);
  if (!found.ok) return found;
  const { enrollmentId, courseId } = found.enrollment;
  return db.transaction(async (tx) => {
    // Two tabs sending at once get numbers 1 and 2, not the same one.
    await tx.select({ id: enrollments.id }).from(enrollments).where(eq(enrollments.id, enrollmentId)).for("update");
    const result = gradeQuiz(await withQuestions(tx, found.quiz), answers);
    if (!result) return { ok: false, reason: "stale" };
    const [last] = await tx
      .select({ n: sql<number>`coalesce(max(${quizAttempts.attemptNumber}), 0)::int` })
      .from(quizAttempts)
      .where(and(eq(quizAttempts.quizId, found.quiz.id), eq(quizAttempts.enrollmentId, enrollmentId)));
    await tx.insert(quizAttempts).values({
      quizId: found.quiz.id,
      enrollmentId,
      userId,
      answers,
      score: result.score,
      passed: result.passed,
      attemptNumber: last.n + 1,
      submittedAt: new Date(),
    });
    return { ok: true, result, enrollmentId, courseId };
  });
}

/** The course's sample quiz cut to its first questions; null when none is on show. */
export async function findSampleQuiz(slug: string): Promise<KeyedQuiz | null> {
  const [row] = await db
    .select(quizHead)
    .from(quizzes)
    .innerJoin(lessons, eq(lessons.id, quizzes.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(
      and(
        eq(courses.slug, slug),
        eq(courses.isPublished, true),
        eq(quizzes.isPublished, true),
        eq(quizzes.isFreeSample, true),
      ),
    )
    .limit(1);
  if (!row) return null;
  const quiz = await withQuestions(db, row);
  return { ...quiz, questions: quiz.questions.slice(0, SAMPLE_QUESTIONS) };
}

/** Grades and stores an attempt at the free sample; it never counts for a certificate. */
export async function submitSampleQuiz({
  slug,
  answers,
  owner,
}: {
  slug: string;
  answers: QuizAnswers;
  owner: { userId: string } | { guestToken: string };
}): Promise<{ ok: true; result: QuizResult } | { ok: false; reason: "no_sample" | "stale" }> {
  const quiz = await findSampleQuiz(slug);
  if (!quiz) return { ok: false, reason: "no_sample" };
  const result = gradeQuiz(quiz, answers);
  if (!result) return { ok: false, reason: "stale" };
  const [last] = await db
    .select({ n: sql<number>`coalesce(max(${quizAttempts.attemptNumber}), 0)::int` })
    .from(quizAttempts)
    .where(
      and(
        eq(quizAttempts.quizId, quiz.id),
        isNull(quizAttempts.enrollmentId),
        "userId" in owner
          ? eq(quizAttempts.userId, owner.userId)
          : eq(quizAttempts.guestToken, owner.guestToken),
      ),
    );
  await db.insert(quizAttempts).values({
    quizId: quiz.id,
    ...owner,
    answers,
    score: result.score,
    passed: result.passed,
    attemptNumber: last.n + 1,
    submittedAt: new Date(),
  });
  return { ok: true, result };
}

/** Published quizzes of a course in lesson order, with this enrollment's best result on each. */
export async function listQuizSummaries(enrollmentId: string, courseId: string): Promise<QuizSummary[]> {
  return db
    .select({
      lessonId: lessons.id,
      orderIndex: lessons.orderIndex,
      title: quizzes.title,
      passScore: quizzes.passScore,
      questionCount: sql<number>`(select count(*)::int from ${quizQuestions} where ${quizQuestions.quizId} = ${quizzes.id})`,
      attemptCount: sql<number>`count(${quizAttempts.id})::int`,
      bestScore: sql<number | null>`max(${quizAttempts.score})`,
      passed: sql<boolean>`coalesce(bool_or(${quizAttempts.passed}), false)`,
    })
    .from(quizzes)
    .innerJoin(lessons, eq(lessons.id, quizzes.lessonId))
    .leftJoin(
      quizAttempts,
      and(eq(quizAttempts.quizId, quizzes.id), eq(quizAttempts.enrollmentId, enrollmentId)),
    )
    .where(and(eq(lessons.courseId, courseId), eq(quizzes.isPublished, true)))
    .groupBy(quizzes.id, lessons.id)
    .orderBy(asc(lessons.orderIndex));
}
