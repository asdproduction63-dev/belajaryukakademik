import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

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
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">
      <Link
        href={routes.course(course.slug)}
        className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke detail kelas
      </Link>

      <header className="mt-4 flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">Materi gratis</p>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance">
          {course.title}
        </h1>
        <p className="text-muted-foreground">
          {previews.length > 0
            ? `Coba ${previews.length} materi tanpa membeli. ${locked} materi lainnya terbuka setelah kamu membeli kelas.`
            : "Kelas ini belum menyediakan materi gratis."}
        </p>
      </header>

      {lessons.length === 0 ? (
        <p className="mt-6 rounded-lg border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
          Daftar materi sedang disiapkan.
        </p>
      ) : (
        <ol className="mt-6 divide-y overflow-hidden rounded-2xl border-2 border-foreground/10">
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

      <section className="mt-6 flex flex-col gap-3 rounded-2xl bg-muted/60 p-5 sm:flex-row sm:items-center sm:justify-between">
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
    </main>
  );
}
