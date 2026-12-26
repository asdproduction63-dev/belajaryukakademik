import { ArrowLeft, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CourseOverview } from "@/components/course/course-overview";
import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { LessonList } from "@/components/course/lesson-list";
import { MobileBuyBar, PurchaseCard } from "@/components/course/purchase-card";
import { SampleQuizSection } from "@/components/course/sample-quiz-section";
import { LevelBadge } from "@/components/course/level-badge";
import {
  getLessonsForCourse,
  getPublishedCourseBySlug,
  getPublishedCourses,
} from "@/lib/courses/queries";
import { getSessionUser } from "@/lib/auth/session";
import { getSampleQuiz } from "@/lib/quiz/queries";
import { routes } from "@/lib/routes";

export async function generateStaticParams() {
  const courses = await getPublishedCourses();
  // Cache Components rejects an empty list; the placeholder matches no course and 404s.
  if (courses.length === 0) return [{ slug: "__placeholder__" }];
  return courses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/kelas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) return { title: "Kelas tidak tersedia" };
  return {
    title: `${course.title}`,
    description:
      course.description ||
      `Kelas ${course.subject} jenjang ${course.level} di BelajarYuk Akademik, harga jelas dan akses langsung setelah bayar.`,
  };
}

export default async function CourseDetailPage({
  params,
}: PageProps<"/kelas/[slug]">) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();
  const [lessons, sample, user] = await Promise.all([
    getLessonsForCourse(course.id),
    getSampleQuiz(course.slug),
    getSessionUser(),
  ]);
  const signedIn = user !== null;

  return (
    <>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 lg:pb-16">
        <Link
          href={routes.catalog}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Kembali ke katalog
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-3">
              <CourseThumbnail
                course={course}
                className="aspect-[5/2] rounded-2xl border-2 border-foreground/10 sm:aspect-[3/1] lg:hidden"
              />
              <div className="hidden flex-wrap gap-1.5 lg:flex">
                <LevelBadge level={course.level} />
                <span className="inline-flex h-6 items-center rounded-md bg-muted px-2 text-sm font-semibold">
                  {course.subject}
                </span>
              </div>
              <h1 className="text-3xl leading-tight font-bold text-balance sm:text-[2.6rem]">
                {course.title}
              </h1>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <BookOpen aria-hidden className="size-4" />
                {course.lessonCount} pertemuan live di Ruang BelajarYuk atau via Zoom dan Google Meet · rekaman bisa diputar ulang
              </p>
            </header>

            <CourseOverview course={course} />
            {sample && <SampleQuizSection course={course} sample={sample} signedIn={signedIn} />}
            <LessonList
              lessons={lessons}
              previewHref={routes.preview(course.slug)}
              unlock={{ course, signedIn }}
            />
          </div>

          <aside className="lg:sticky lg:top-20">
            <PurchaseCard course={course} signedIn={signedIn} />
          </aside>
        </div>
      </main>
      <MobileBuyBar course={course} signedIn={signedIn} />
    </>
  );
}
