import "server-only";

import { randomUUID } from "node:crypto";

import { and, eq, inArray, ne, notInArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { lessons, quizOptions, quizQuestions, quizzes } from "@/db/schema";
import type { KeyedQuiz } from "@/lib/quiz/grade";
import { withQuestions } from "@/lib/quiz/repository";
import { OPTION_LABELS } from "@/lib/quiz/types";

import { lockCourse, UUID } from "./lessons-repository";
import type { AdminQuiz, QuizFormValues } from "./quiz-schema";

export type AdminQuizView = {
  lesson: { id: string; title: string; orderIndex: number };
  /** Null while the lesson has no quiz. */
  quiz: AdminQuiz | null;
  /** Order of the other lesson whose quiz is the course's free sample now. */
  otherSample: number | null;
};

/** What the lesson list shows about a lesson's quiz. */
export type AdminQuizStatus = {
  isPublished: boolean;
  isFreeSample: boolean;
  passScore: number;
  questionCount: number;
};

function toAdminQuiz(row: typeof quizzes.$inferSelect, { questions }: KeyedQuiz): AdminQuiz {
  return {
    title: row.title,
    passScore: row.passScore,
    isPublished: row.isPublished,
    isFreeSample: row.isFreeSample,
    questions: questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options.map((option) => option.text),
      answer: question.options.findIndex((option) => option.isCorrect),
      explanation: question.explanation ?? "",
    })),
  };
}

/** One lesson with its quiz for the editor; null when the lesson is not in this course. */
export async function findAdminQuiz(courseId: string, lessonId: string): Promise<AdminQuizView | null> {
  if (!UUID.test(courseId) || !UUID.test(lessonId)) return null;
  const [[row], [other]] = await Promise.all([
    db
      .select({
        lesson: { id: lessons.id, title: lessons.title, orderIndex: lessons.orderIndex },
        quiz: quizzes,
      })
      .from(lessons)
      .leftJoin(quizzes, eq(quizzes.lessonId, lessons.id))
      .where(and(eq(lessons.id, lessonId), eq(lessons.courseId, courseId))),
    db
      .select({ orderIndex: lessons.orderIndex })
      .from(quizzes)
      .innerJoin(lessons, eq(lessons.id, quizzes.lessonId))
      .where(and(eq(lessons.courseId, courseId), eq(quizzes.isFreeSample, true), ne(lessons.id, lessonId)))
      .limit(1),
  ]);
  if (!row) return null;
  return {
    lesson: row.lesson,
    quiz: row.quiz && toAdminQuiz(row.quiz, await withQuestions(db, row.quiz)),
    otherSample: other?.orderIndex ?? null,
  };
}

/** Quiz state per lesson id of a course; lessons without a quiz are absent. */
export async function listQuizStatuses(courseId: string): Promise<Record<string, AdminQuizStatus>> {
  if (!UUID.test(courseId)) return {};
  const rows = await db
    .select({
      lessonId: quizzes.lessonId,
      isPublished: quizzes.isPublished,
      isFreeSample: quizzes.isFreeSample,
      passScore: quizzes.passScore,
      questionCount: sql<number>`count(${quizQuestions.id})::int`,
    })
    .from(quizzes)
    .innerJoin(lessons, eq(lessons.id, quizzes.lessonId))
    .leftJoin(quizQuestions, eq(quizQuestions.quizId, quizzes.id))
    .where(eq(lessons.courseId, courseId))
    .groupBy(quizzes.id);
  return Object.fromEntries(rows.map(({ lessonId, ...status }) => [lessonId, status]));
}

export type SaveQuizResult =
  | { ok: true; quiz: AdminQuiz }
  | { ok: false; reason: "course_not_found" | "lesson_not_found" | "stale_questions" };

/**
 * Creates or replaces the quiz of a lesson as one step. Stored questions keep
 * their ids; options get new ids as soon as one of their texts changes, so an
 * answer to the old wording is refused instead of graded against the new one.
 */
export async function saveQuiz(
  courseId: string,
  lessonId: string,
  values: QuizFormValues,
): Promise<SaveQuizResult> {
  if (!UUID.test(lessonId)) return { ok: false, reason: "lesson_not_found" };
  return db.transaction(async (tx) => {
    // The course lock also keeps "one free sample per course" true.
    if (!(await lockCourse(tx, courseId))) return { ok: false, reason: "course_not_found" };
    const [lesson] = await tx
      .select({ id: lessons.id })
      .from(lessons)
      .where(and(eq(lessons.id, lessonId), eq(lessons.courseId, courseId)));
    if (!lesson) return { ok: false, reason: "lesson_not_found" };

    const [existing] = await tx.select().from(quizzes).where(eq(quizzes.lessonId, lessonId));
    const stored = new Map(
      (existing ? (await withQuestions(tx, existing)).questions : []).map((question) => [question.id, question]),
    );
    const sentIds = values.questions.flatMap((question) => question.id ?? []);
    if (new Set(sentIds).size !== sentIds.length || !sentIds.every((id) => stored.has(id))) {
      return { ok: false, reason: "stale_questions" };
    }

    const head = {
      title: values.title,
      passScore: values.passScore,
      isPublished: values.isPublished,
      isFreeSample: values.isFreeSample,
      updatedAt: new Date(),
    };
    const [quiz] = await tx
      .insert(quizzes)
      .values({ lessonId, ...head })
      .onConflictDoUpdate({ target: quizzes.lessonId, set: head })
      .returning();
    if (values.isFreeSample) {
      const courseLessons = tx.select({ id: lessons.id }).from(lessons).where(eq(lessons.courseId, courseId));
      await tx
        .update(quizzes)
        .set({ isFreeSample: false })
        .where(and(inArray(quizzes.lessonId, courseLessons), ne(quizzes.id, quiz.id)));
    }

    await tx
      .delete(quizQuestions)
      .where(
        and(eq(quizQuestions.quizId, quiz.id), sentIds.length > 0 ? notInArray(quizQuestions.id, sentIds) : undefined),
      );

    const rows = values.questions.map((question, index) => ({
      id: question.id ?? randomUUID(),
      quizId: quiz.id,
      prompt: question.prompt,
      explanation: question.explanation || null,
      orderIndex: index + 1,
    }));
    if (rows.length > 0) {
      await tx
        .insert(quizQuestions)
        .values(rows)
        .onConflictDoUpdate({
          target: quizQuestions.id,
          set: {
            prompt: sql`excluded.prompt`,
            explanation: sql`excluded.explanation`,
            orderIndex: sql`excluded.order_index`,
          },
        });
      const changed = values.questions.flatMap((question, index) => {
        const before = question.id ? stored.get(question.id) : undefined;
        const same = before?.options.every(
          (option, i) => option.text === question.options[i] && option.isCorrect === (question.answer === i),
        );
        return same ? [] : [{ id: rows[index].id, question }];
      });
      if (changed.length > 0) {
        await tx.delete(quizOptions).where(
          inArray(
            quizOptions.questionId,
            changed.map((item) => item.id),
          ),
        );
        await tx.insert(quizOptions).values(
          changed.flatMap(({ id, question }) =>
            question.options.map((text, i) => ({
              questionId: id,
              label: OPTION_LABELS[i],
              text,
              isCorrect: question.answer === i,
              orderIndex: i + 1,
            })),
          ),
        );
      }
    }
    return { ok: true, quiz: toAdminQuiz(quiz, await withQuestions(tx, quiz)) };
  });
}
