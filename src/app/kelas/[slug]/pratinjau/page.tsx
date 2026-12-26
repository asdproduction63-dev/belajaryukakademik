import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BandTitle, PageBand } from "@/components/page-band";
import { LessonCard } from "@/components/course/lesson-card";
import { BuyButton } from "@/components/course/purchase-card";
import { PriceTag } from "@/components/course/price-tag";
import { getSessionUser } from "@/lib/auth/session";
import {
  getLessonsForCourse,
  getPublishedCourseBySlug,
  getPublishedCourses,
} from "@/lib/courses/queries";
import { routes } from "@/lib/routes";

export async function generateStaticParams() {
  const courses = await getPublishedCourses();
  if (courses.length === 0) return [{ slug: "__placeholder__" }];
  return courses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/kelas/[slug]/pratinjau">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  return {
    title: course
      ? `Materi gratis: ${course.title}`
      : "Kelas tidak tersedia",
  };
}

export default async function PreviewListPage({
  params,
}: PageProps<"/kelas/[slug]/pratinjau">) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();
  const [lessons, user] = await Promise.all([
    getLessonsForCourse(course.id),
    getSessionUser(),
  ]);

  const previews = lessons.filter((lesson) => lesson.isPreview);
  const locked = lessons.length - previews.length;

  return (
    <main className="flex-1">
      <PageBand level={course.level} back={{ href: routes.course(course.slug), label: course.title }} className="max-w-4xl">
        <BandTitle className="sm:text-4xl">Pertemuan gratis</BandTitle>
        <p className="mt-3 max-w-xl leading-relaxed">
          {previews.length > 0
            ? `Coba ${previews.length} materi tanpa membeli. ${locked} materi lainnya terbuka setelah kamu membeli kelas.`
            : "Kelas ini belum menyediakan materi gratis."}
        </p>
      </PageBand>
      <div className="mx-auto w-full max-w-4xl px-4 pt-2 pb-16">

      {lessons.length === 0 ? (
        <p className="mt-6 rounded-lg border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
          Daftar materi sedang disiapkan.
        </p>
      ) : (
        <ol className="mt-6 divide-y overflow-hidden rounded-3xl border-2 border-foreground bg-card">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <LessonCard
                lesson={lesson}
                href={routes.previewLesson(course.slug, lesson.orderIndex)}
                // Previews are already listed on this page, so the dialog skips that link.
                unlock={{ course, signedIn: user !== null, hasPreviews: false }}
              />
            </li>
          ))}
        </ol>
      )}

      <section className="mt-6 flex flex-col gap-3 rounded-3xl bg-secondary p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">Buka semua {lessons.length} materi</p>
          <p className="text-sm text-muted-foreground">
            <PriceTag amount={course.price} className="text-foreground" />{" "}
            sekali bayar, langsung terbuka setelah pembayaran berhasil.
          </p>
        </div>
        <BuyButton
          course={course}
          signedIn={user !== null}
          className="sm:w-auto sm:px-6"
        />
      </section>
      </div>
    </main>
  );
}
