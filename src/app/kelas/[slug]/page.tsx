import { ArrowLeft, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CourseOverview } from "@/components/course/course-overview";
import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { LessonList } from "@/components/course/lesson-list";
import { MobileBuyBar, PurchaseCard } from "@/components/course/purchase-card";
import { Badge } from "@/components/ui/badge";
import {
  getLessonsForCourse,
  getPublishedCourseBySlug,
  getPublishedCourses,
} from "@/lib/courses/queries";
import { getSessionUser } from "@/lib/auth/session";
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
  if (!course) return { title: "Kelas tidak tersedia — BukaKelas" };
  return {
    title: `${course.title} — BukaKelas`,
    description:
      course.description ||
      `Kelas ${course.subject} jenjang ${course.level} di BukaKelas, harga jelas dan akses langsung setelah bayar.`,
  };
}

export default async function CourseDetailPage({
  params,
}: PageProps<"/kelas/[slug]">) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();
  const [lessons, user] = await Promise.all([
    getLessonsForCourse(course.id),
    getSessionUser(),
  ]);
  const signedIn = user !== null;

  return (
    <>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 lg:pb-16">
        <Link
          href={routes.catalog}
          className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Kembali ke katalog
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-3">
              <CourseThumbnail
                course={course}
                className="aspect-[5/2] rounded-xl sm:aspect-[16/9] lg:hidden [&>svg]:size-10 sm:[&>svg]:size-14"
              />
              <div className="flex flex-wrap gap-1.5">
                <Badge>{course.level}</Badge>
                <Badge variant="secondary">{course.subject}</Badge>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                {course.title}
              </h1>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <BookOpen className="size-4" />
                {course.lessonCount} pertemuan · video dan materi teks
              </p>
            </header>

            <CourseOverview course={course} />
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
