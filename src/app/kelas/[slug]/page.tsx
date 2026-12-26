import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CourseOverview } from "@/components/course/course-overview";
import { CourseDeck } from "@/components/course/course-grid";
import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { LessonList } from "@/components/course/lesson-list";
import { MobileBuyBar, PurchaseCard } from "@/components/course/purchase-card";
import { SampleQuizSection } from "@/components/course/sample-quiz-section";
import { LevelBadge } from "@/components/course/level-badge";
import { BandTitle, PageBand } from "@/components/page-band";
import {
  getLessonsForCourse,
  getPublishedCourseBySlug,
  getPublishedCourses,
} from "@/lib/courses/queries";
import { getSessionUser } from "@/lib/auth/session";
import { getSampleQuiz } from "@/lib/quiz/queries";
import { routes } from "@/lib/routes";

const bandLink =
  "inline-flex min-h-11 items-center rounded-md underline underline-offset-4 hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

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
  const [lessons, sample, user, published] = await Promise.all([
    getLessonsForCourse(course.id),
    getSampleQuiz(course.slug),
    getSessionUser(),
    getPublishedCourses(),
  ]);
  const signedIn = user !== null;
  const hasPreview = lessons.some((lesson) => lesson.isPreview);
  const others = published.filter((item) => item.level === course.level && item.id !== course.id);

  return (
    <>
      <main className="flex-1 pb-28 lg:pb-16">
        <PageBand level={course.level} back={{ href: routes.catalogSection, label: "Semua kelas" }} className="lg:pb-14">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge level={course.level} />
                <span className="font-display text-lg font-semibold">{course.subject}</span>
              </div>
              <BandTitle>{course.title}</BandTitle>
              <p className="max-w-xl leading-relaxed">
                {course.lessonCount} pertemuan live di Ruang BelajarYuk atau lewat Zoom dan Google Meet. Rekamannya
                bisa diputar ulang.
              </p>
              {(hasPreview || sample) && (
                <p className="flex flex-wrap gap-x-5 font-semibold">
                  {hasPreview && (
                    <Link href={routes.preview(course.slug)} className={bandLink}>
                      Buka pertemuan gratis
                    </Link>
                  )}
                  {sample && (
                    <a href="#kuis-contoh" className={bandLink}>
                      Coba kuis contoh
                    </a>
                  )}
                </p>
              )}
            </div>
            <CourseThumbnail
              course={course}
              className="aspect-[2/1] rounded-2xl border-2 border-foreground bg-paper lg:hidden"
            />
          </div>
        </PageBand>

        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
          <div className="flex min-w-0 flex-col gap-12 pt-9">
            <CourseOverview course={course} />
            <LessonList
              lessons={lessons}
              previewHref={routes.preview(course.slug)}
              unlock={{ course, signedIn }}
            />
            {sample && <SampleQuizSection course={course} sample={sample} signedIn={signedIn} />}
          </div>

          {/* Desktop: the card starts inside the band, like a sheet laid over its edge. */}
          <aside className="lg:sticky lg:top-20 lg:-mt-60">
            <PurchaseCard course={course} signedIn={signedIn} />
          </aside>
        </div>

        {others.length > 0 && (
          <section aria-labelledby="others-heading" className="mx-auto mt-14 w-full max-w-6xl px-4 sm:mt-20">
            <h2 id="others-heading" className="mb-3 text-2xl font-bold sm:text-3xl">
              Kelas {course.level} lainnya
            </h2>
            <CourseDeck courses={others} label={`Kelas ${course.level} lainnya`} />
          </section>
        )}
      </main>
      <MobileBuyBar course={course} signedIn={signedIn} />
    </>
  );
}
