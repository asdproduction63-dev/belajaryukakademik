import { ArrowLeft, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LessonPlayer } from "@/components/course/lesson-player";
import { PriceTag } from "@/components/course/price-tag";
import { BuyButton } from "@/components/course/purchase-card";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import {
  getLessonsForCourse,
  getPreviewLessonParams,
  getPublishedCourseBySlug,
} from "@/lib/courses/queries";
import type { Course, Lesson } from "@/lib/courses/types";
import { routes } from "@/lib/routes";

type Props = PageProps<"/kelas/[slug]/pratinjau/[order]">;

export async function generateStaticParams() {
  const params = await getPreviewLessonParams();
  // Cache Components rejects an empty list; the placeholder matches no course and 404s.
  return params.length > 0 ? params : [{ slug: "__placeholder__", order: "1" }];
}

async function load(params: Props["params"]) {
  const { slug, order } = await params;
  const course = await getPublishedCourseBySlug(slug);
  if (!course) return null;
  const lessons = await getLessonsForCourse(course.id);
  const lesson = lessons.find((item) => String(item.orderIndex) === order);
  return lesson ? { course, lessons, lesson } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return { title: "Materi tidak ditemukan" };
  return { title: `${data.lesson.title} · ${data.course.title}` };
}

export default async function PreviewLessonPage({ params }: Props) {
  const [data, user] = await Promise.all([load(params), getSessionUser()]);
  if (!data) notFound();
  const { course, lessons, lesson } = data;
  const signedIn = user !== null;

  const previews = lessons.filter((item) => item.isPreview);
  const position = previews.findIndex((item) => item.id === lesson.id);
  const prev = position > 0 ? previews[position - 1] : null;
  const next =
    position >= 0 && position < previews.length - 1
      ? previews[position + 1]
      : null;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">
      <Link
        href={routes.preview(course.slug)}
        className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Semua materi gratis
      </Link>

      <header className="mt-4 flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {course.title} · Pertemuan {lesson.orderIndex} dari {lessons.length}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance">
          {lesson.title}
        </h1>
      </header>

      {lesson.isPreview ? (
        <article className="mt-5 flex flex-col gap-5">
          <LessonPlayer lesson={lesson} />
          {lesson.content && (
            <section
              aria-label="Materi teks"
              className="leading-relaxed whitespace-pre-line"
            >
              {lesson.content}
            </section>
          )}
          <nav
            aria-label="Materi gratis lainnya"
            className="flex justify-between gap-3"
          >
            {prev ? (
              <PreviewNavLink course={course} lesson={prev} direction="prev" />
            ) : (
              <span />
            )}
            {next && (
              <PreviewNavLink course={course} lesson={next} direction="next" />
            )}
          </nav>
        </article>
      ) : (
        <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Lock className="size-6" strokeWidth={2.25} />
          </span>
          <h2 className="font-semibold">
            Materi ini terbuka setelah kamu membeli kelas
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Coba dulu materi gratisnya, atau beli kelas untuk membuka semua{" "}
            {lessons.length} pertemuan.
          </p>
        </div>
      )}

      <section className="mt-8 flex flex-col gap-3 rounded-2xl bg-muted/60 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">
            Lanjut belajar semua {lessons.length} pertemuan
          </p>
          <p className="text-sm text-muted-foreground">
            <PriceTag amount={course.price} className="text-foreground" />{" "}
            sekali bayar, langsung terbuka setelah pembayaran berhasil.
          </p>
        </div>
        <BuyButton
          course={course}
          signedIn={signedIn}
          className="sm:w-auto sm:px-6"
        />
      </section>
    </main>
  );
}

function PreviewNavLink({
  course,
  lesson,
  direction,
}: {
  course: Course;
  lesson: Lesson;
  direction: "prev" | "next";
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <Link
      href={routes.previewLesson(course.slug, lesson.orderIndex)}
      className={buttonVariants({
        variant: "outline",
        className: direction === "next" ? "ml-auto" : undefined,
      })}
    >
      {direction === "prev" && <Icon aria-hidden className="size-4" />}
      {direction === "prev" ? "Sebelumnya" : "Materi gratis berikutnya"}
      {direction === "next" && <Icon aria-hidden className="size-4" />}
    </Link>
  );
}
