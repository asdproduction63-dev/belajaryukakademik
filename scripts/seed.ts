/**
 * Seeds the sample courses and their lessons, demo accounts, and sample orders
 * (seed-transactions.ts). Safe to re-run: courses are upserted
 * by slug, lessons by (course, order), so existing ids and related data survive.
 * Free previews get the sample material from preview-material.ts. Lessons beyond a
 * course's sample count are removed, then the result is checked.
 *   npm run db:seed
 */
import { and, eq, gt, inArray, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { hashPassword } from "better-auth/crypto";

import {
  accounts,
  courses,
  enrollments,
  lessonProgress,
  lessons,
  users,
  type NewCourseRow,
  type NewLessonRow,
  type NewUserRow,
} from "../src/db/schema";
import { MOCK_COURSES } from "../src/lib/courses/mock-data";
import { MOCK_LESSONS } from "../src/lib/courses/mock-lessons";

import { seedSampleTransactions } from "./seed-transactions";

// Not "@/db": that module is server-only and refuses to load outside Next.js.
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL belum diatur. Jalankan `neon env pull`.");
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

const rows: NewCourseRow[] = MOCK_COURSES.map((course) => ({
  title: course.title,
  slug: course.slug,
  level: course.level,
  subject: course.subject,
  description: course.description,
  syllabus: course.syllabus,
  price: course.price,
  thumbnailUrl: course.thumbnailUrl,
  isPublished: course.isPublished,
  createdAt: new Date(course.createdAt),
}));

async function main() {
  await db
    .insert(courses)
    .values(rows)
    .onConflictDoUpdate({
      target: courses.slug,
      set: {
        title: sql`excluded.title`,
        level: sql`excluded.level`,
        subject: sql`excluded.subject`,
        description: sql`excluded.description`,
        syllabus: sql`excluded.syllabus`,
        price: sql`excluded.price`,
        thumbnailUrl: sql`excluded.thumbnail_url`,
        isPublished: sql`excluded.is_published`,
      },
    });
  const published = rows.filter((row) => row.isPublished).length;
  console.log(`Seeded ${rows.length} courses (${published} published).`);

  // Mock lessons point at mock course ids; map them to the real ids via slug.
  const idBySlug = new Map(
    (await db.select({ id: courses.id, slug: courses.slug }).from(courses)).map((c) => [c.slug, c.id]),
  );
  const slugByMockId = new Map(MOCK_COURSES.map((course) => [course.id, course.slug]));
  const lessonRows: NewLessonRow[] = MOCK_LESSONS.map((lesson) => ({
    courseId: idBySlug.get(slugByMockId.get(lesson.courseId)!)!,
    title: lesson.title,
    orderIndex: lesson.orderIndex,
    videoUrl: lesson.videoUrl,
    content: lesson.content,
    isPreview: lesson.isPreview,
  }));
  if (lessonRows.length > 0) {
    await db
      .insert(lessons)
      .values(lessonRows)
      .onConflictDoUpdate({
        target: [lessons.courseId, lessons.orderIndex],
        set: {
          title: sql`excluded.title`,
          videoUrl: sql`excluded.video_url`,
          content: sql`excluded.content`,
          isPreview: sql`excluded.is_preview`,
        },
      });
  }
  console.log(`Seeded ${lessonRows.length} lessons.`);

  // Upserts never delete: drop leftovers when a sample course now has fewer lessons.
  let removed = 0;
  for (const course of MOCK_COURSES) {
    const courseId = idBySlug.get(course.slug)!;
    const count = MOCK_LESSONS.filter((lesson) => lesson.courseId === course.id).length;
    const result = await db
      .delete(lessons)
      .where(and(eq(lessons.courseId, courseId), gt(lessons.orderIndex, count)));
    removed += (result.rowCount ?? 0);
  }
  if (removed > 0) console.log(`Removed ${removed} leftover lessons.`);

  await seedDemoEnrollments(idBySlug);
  await seedSampleTransactions(db, idBySlug);

  const sampleSlugs = new Set(MOCK_COURSES.map((course) => course.slug));
  await verify([...idBySlug].filter(([slug]) => sampleSlugs.has(slug)));
}

/**
 * The demo student (siswa@contoh.test, id "u-demo") already owns a few courses,
 * so "Kelas Saya" is not empty: one in progress, one finished, one not started.
 * Existing access and progress are left as they are, so clicks made while
 * trying the app survive a re-seed.
 */
const DEMO_USER_ID = "u-demo";
const DEMO_ENROLLMENTS: [slug: string, enrolledAt: string, lessonsDone: number | "all"][] = [
  ["fisika-sma-kelas-10-gerak-dan-hukum-newton", "2026-11-28", 6],
  ["kimia-sma-kelas-11-stoikiometri-dan-larutan", "2026-11-02", "all"],
  ["matematika-smp-kelas-8-aljabar-dan-persamaan-garis", "2026-10-20", 0],
];

/**
 * Demo accounts: the student above and an admin for the panel. Both sign in at
 * /masuk (or /admin/masuk) with their email and DEMO_PASSWORD. Test values for
 * local and preview databases only; never seed them into production.
 */
const DEMO_PASSWORD = "BelajarDemo2026";
const DEMO_USERS: NewUserRow[] = [
  { id: DEMO_USER_ID, name: "Siswa Demo", email: "siswa@contoh.test", role: "student" },
  { id: "u-admin", name: "Admin BelajarYuk", email: "admin@contoh.test", role: "admin" },
];

async function seedDemoUsers() {
  // Names follow the seed (the product was renamed); email, role and password stay.
  const result = await db
    .insert(users)
    .values(DEMO_USERS)
    .onConflictDoUpdate({ target: users.id, set: { name: sql`excluded.name` } });
  console.log(`Seeded ${result.rowCount ?? 0} demo users (new or renamed).`);

  // Better Auth keeps the password hash on a "credential" account per user.
  const hash = await hashPassword(DEMO_PASSWORD);
  const logins = await db
    .insert(accounts)
    .values(
      DEMO_USERS.map((user) => ({
        id: `acc-${user.id}`,
        userId: user.id,
        accountId: user.id,
        providerId: "credential",
        password: hash,
      })),
    )
    .onConflictDoNothing();
  console.log(`Seeded ${logins.rowCount ?? 0} demo logins.`);
}

async function seedDemoEnrollments(idBySlug: Map<string, string>) {
  await seedDemoUsers();
  const result = await db
    .insert(enrollments)
    .values(
      DEMO_ENROLLMENTS.map(([slug, enrolledAt]) => ({
        userId: DEMO_USER_ID,
        courseId: idBySlug.get(slug)!,
        enrolledAt: new Date(enrolledAt),
      })),
    )
    .onConflictDoNothing();
  console.log(`Seeded ${(result.rowCount ?? 0)} demo enrollments for ${DEMO_USER_ID}.`);

  let marked = 0;
  for (const [slug, enrolledAt, lessonsDone] of DEMO_ENROLLMENTS) {
    if (lessonsDone === 0) continue;
    const courseId = idBySlug.get(slug)!;
    const [enrollment] = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(and(eq(enrollments.userId, DEMO_USER_ID), eq(enrollments.courseId, courseId)));
    if (!enrollment) continue;
    const done = await db
      .select({ id: lessons.id, orderIndex: lessons.orderIndex })
      .from(lessons)
      .where(
        lessonsDone === "all"
          ? eq(lessons.courseId, courseId)
          : and(eq(lessons.courseId, courseId), lte(lessons.orderIndex, lessonsDone)),
      );
    if (done.length === 0) continue;
    // One lesson a day from the purchase date, so completed_at reads plausibly.
    const start = new Date(enrolledAt).getTime();
    const result = await db
      .insert(lessonProgress)
      .values(
        done.map((lesson) => ({
          enrollmentId: enrollment.id,
          lessonId: lesson.id,
          completedAt: new Date(start + lesson.orderIndex * 86_400_000),
        })),
      )
      .onConflictDoNothing();
    marked += result.rowCount ?? 0;
  }
  console.log(`Seeded ${marked} demo lesson progress rows.`);
}

/** Shortest text a free preview may have; the one-line summaries are about 110 chars. */
const MIN_PREVIEW_CHARS = 300;

/** Fails the run if a published sample course is unusable on the detail or preview page. */
async function verify(seeded: [slug: string, id: string][]) {
  const ids = seeded.map(([, id]) => id);
  const rows = await db
    .select({
      slug: courses.slug,
      isPublished: courses.isPublished,
      lessons: sql<number>`count(${lessons.id})`.mapWith(Number),
      previews: sql<number>`count(*) filter (where ${lessons.isPreview})`.mapWith(Number),
      maxOrder: sql<number>`coalesce(max(${lessons.orderIndex}), 0)`.mapWith(Number),
    })
    .from(courses)
    .leftJoin(lessons, eq(lessons.courseId, courses.id))
    .where(inArray(courses.id, ids))
    .groupBy(courses.id);

  const problems: string[] = [];
  for (const row of rows) {
    const status = row.isPublished ? "terbit" : "draf";
    console.log(`  ${row.slug.padEnd(50)} ${status.padEnd(6)} ${row.lessons} pertemuan, ${row.previews} gratis`);
    if (!row.isPublished) continue;
    if (row.lessons === 0) problems.push(`${row.slug}: tanpa pertemuan`);
    if (row.maxOrder !== row.lessons) problems.push(`${row.slug}: urutan pertemuan bolong`);
    if (row.previews === 0) problems.push(`${row.slug}: tanpa materi gratis`);
  }

  // A free preview is how visitors judge a course: it needs real sample material.
  const thinPreviews = await db
    .select({ slug: courses.slug, orderIndex: lessons.orderIndex })
    .from(lessons)
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(
      and(
        inArray(courses.id, ids),
        eq(courses.isPublished, true),
        eq(lessons.isPreview, true),
        sql`length(coalesce(${lessons.content}, '')) < ${MIN_PREVIEW_CHARS}`,
      ),
    );
  for (const lesson of thinPreviews) {
    problems.push(`${lesson.slug} #${lesson.orderIndex}: materi gratis tanpa isi contoh`);
  }

  if (problems.length > 0) {
    throw new Error(["Seed tidak valid:", ...problems.map((p) => `- ${p}`)].join("\n"));
  }
  console.log("Seed OK.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
