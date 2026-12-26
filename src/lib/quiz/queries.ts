import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db";
import { courses, lessons, quizzes } from "@/db/schema";
import { CATALOG_TAG } from "@/lib/courses/queries";

import { toPublicQuiz } from "./grade";
import { findSampleQuiz } from "./repository";
import type { PublicQuiz } from "./types";

export type SampleQuizData = {
  quiz: PublicQuiz;
  /** Published quizzes in the whole course. */
  quizCount: number;
};

/** The free sample quiz of a published course, without its key; null when there is none. */
export async function getSampleQuiz(slug: string): Promise<SampleQuizData | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const quiz = await findSampleQuiz(slug);
  if (!quiz) return null;
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(quizzes)
    .innerJoin(lessons, eq(lessons.id, quizzes.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(and(eq(courses.slug, slug), eq(quizzes.isPublished, true)));
  return { quiz: toPublicQuiz(quiz), quizCount: row.n };
}

/** Courses whose page has a sample quiz, for the catalog cards. */
export async function getSampleQuizCourseIds(): Promise<string[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await db
    .selectDistinct({ courseId: lessons.courseId })
    .from(quizzes)
    .innerJoin(lessons, eq(lessons.id, quizzes.lessonId))
    .where(and(eq(quizzes.isPublished, true), eq(quizzes.isFreeSample, true)));
  return rows.map((row) => row.courseId);
}
