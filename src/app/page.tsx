import Link from "next/link";
import { Suspense } from "react";

import { Sparkle, Swoosh } from "@/components/brand/swoosh";
import { CatalogEmptyState } from "@/components/course/catalog-empty-state";
import { CourseCatalog } from "@/components/course/course-catalog";
import { CourseGrid } from "@/components/course/course-grid";
import { LiveSessions } from "@/components/course/live-sessions";
import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { LEVEL_STYLE } from "@/components/course/level-badge";
import { PriceTag } from "@/components/course/price-tag";
import { FILTER_PARAM } from "@/lib/courses/filters";
import { getPreviewSummary, getPublishedCourses } from "@/lib/courses/queries";
import { getSampleQuizCourseIds } from "@/lib/quiz/queries";
import { routes } from "@/lib/routes";
import { formatRupiah } from "@/lib/format";
import { LEVELS, type Course, type Level } from "@/lib/courses/types";
import { PAYMENT_WINDOW_MINUTES } from "@/lib/payments/types";
import { cn } from "@/lib/utils";

const LEVEL_NOTE: Record<Level, string> = {
  SD: "Kelas 1 sampai 6",
  SMP: "Kelas 7 sampai 9",
  SMA: "Kelas 10 sampai 12",
};

/** Count and lowest price per level, from the courses actually on sale. */
function levelSummary(courses: Course[]) {
  return LEVELS.map((level) => {
    const prices = courses.filter((c) => c.level === level).map((c) => c.price);
    return { level, count: prices.length, from: prices.length ? Math.min(...prices) : null };
  });
}

export default async function CatalogPage() {
  const [published, previews, sampleCourseIds] = await Promise.all([
    getPublishedCourses(),
    getPreviewSummary(),
    getSampleQuizCourseIds(),
  ]);
  const courses = published.map((course) => ({
    ...course,
    hasSampleQuiz: sampleCourseIds.includes(course.id),
  }));
  const levels = levelSummary(courses);
  const freeCourses = courses.filter((course) => course.price === 0);
  const previewCourses = courses
    .filter((course) => course.price > 0 && previews[course.id])
    .map((course) => ({ course, ...previews[course.id]! }));
  const hasFree = freeCourses.length > 0 || previewCourses.length > 0;

  return (
    <main className="flex-1">
      {/* Opening: the promise on the left, the three doors (levels) on the right. */}
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-8 pb-10 sm:pt-14 sm:pb-14 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-12">
        <div className="relative">
          <Sparkle className="absolute -top-3 right-2 size-7 text-violet sm:-top-5 sm:right-10 sm:size-9" />
          <h1 className="text-[2.35rem] leading-[1.02] font-bold text-balance sm:text-6xl">
            Kelas SD, SMP, SMA dengan harga yang{" "}
            <Swoosh>jelas</Swoosh> dari awal.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Pilih kelas, lihat harganya, bayar lewat QRIS, transfer bank, atau
            kartu. Belajarnya live di Ruang BelajarYuk pada situs ini, atau
            lewat Zoom dan Google Meet, dan rekaman setiap pertemuan bisa kamu
            putar ulang.
          </p>
          {hasFree && (
            <p className="mt-3 max-w-xl text-sm font-medium text-foreground">
              Ragu dulu?{" "}
              <a href="#gratis" className="text-primary underline underline-offset-4 hover:decoration-2">
                Coba kelas dan pertemuan gratisnya
              </a>{" "}
              sebelum membeli.
            </p>
          )}
        </div>

        <nav aria-label="Pilih jenjang" className="flex flex-col gap-3">
          {levels.map(({ level, count, from }, index) => (
            <Link
              key={level}
              href={`/?${FILTER_PARAM.level}=${level}#katalog`}
              aria-label={`${level}, ${LEVEL_NOTE[level]}: ${count} kelas${from !== null ? `, mulai ${from === 0 ? "gratis" : formatRupiah(from)}` : ""}`}
              className={cn(
                "group flex items-center gap-4 rounded-2xl border-2 border-foreground bg-paper p-3 pr-4 transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-sticker focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 active:shadow-none sm:p-4",
                // A slight stagger, like cards laid on a desk.
                index === 1 && "lg:ml-8",
                index === 2 && "lg:ml-3",
              )}
            >
              <span
                className={cn(
                  "flex h-14 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-bold sm:h-16 sm:w-20 sm:text-3xl",
                  LEVEL_STYLE[level].solid,
                )}
              >
                {level}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-display text-lg leading-tight font-semibold">
                  {LEVEL_NOTE[level]}
                </span>
                <span className="text-sm text-muted-foreground">
                  {count > 0 ? `${count} kelas` : "Belum ada kelas"}
                </span>
              </span>
              {from !== null && (
                <span className="flex shrink-0 flex-col items-end text-right">
                  <span className="text-xs text-muted-foreground">mulai</span>
                  <PriceTag amount={from} className="font-display text-base sm:text-lg" />
                </span>
              )}
            </Link>
          ))}
        </nav>
      </section>

      {/* Request-time: which sessions are live depends on the clock. */}
      <Suspense fallback={null}>
        <LiveSessions />
      </Suspense>

      {hasFree && <FreeToTry freeCourses={freeCourses} previewCourses={previewCourses} />}

      <section
        id="katalog"
        aria-labelledby="catalog-heading"
        className="scroll-mt-20 border-y-2 border-foreground/10 bg-paper"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
          <h2 id="catalog-heading" className="mb-5 text-3xl font-bold sm:text-4xl">
            Semua kelas
          </h2>
          {courses.length === 0 ? (
            <CatalogEmptyState />
          ) : (
            // Filters read the URL on the client; the prerendered fallback is the full list.
            <Suspense fallback={<CourseGrid courses={courses} />}>
              <CourseCatalog courses={courses} />
            </Suspense>
          )}
        </div>
      </section>

      <HowBuyingWorks />
      <MoreFromUs />
    </main>
  );
}

const PREVIEW_ROWS = 6;

/**
 * Two ways in without paying: whole courses priced Rp0 (cards, like the
 * catalog), then paid courses that open some meetings for free (a list that
 * goes straight to the first free meeting). Hidden when there is neither.
 */
function FreeToTry({
  freeCourses,
  previewCourses,
}: {
  freeCourses: Course[];
  previewCourses: { course: Course; count: number; firstOrder: number }[];
}) {
  return (
    <section id="gratis" aria-labelledby="free-heading" className="scroll-mt-20 border-t-2 border-foreground/10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
        <div className="mb-6 flex flex-col gap-2 sm:mb-8">
          <h2 id="free-heading" className="text-3xl font-bold sm:text-4xl">
            Coba dulu, <Swoosh>gratis</Swoosh>.
          </h2>
          <p className="max-w-2xl text-muted-foreground">
            Tanpa bayar dan tanpa kartu. Kelas gratis cukup daftar akun; pertemuan
            pratinjau bahkan bisa dibuka tanpa akun.
          </p>
        </div>

        {freeCourses.length > 0 && (
          <div className="mb-10">
            <h3 className="mb-3 font-display text-xl font-semibold">
              Kelas gratis penuh · {freeCourses.length} kelas
            </h3>
            <CourseGrid courses={freeCourses} />
          </div>
        )}

        {previewCourses.length > 0 && (
          <div>
            <h3 className="mb-3 font-display text-xl font-semibold">
              Pertemuan gratis dari kelas berbayar
            </h3>
            <ul className="grid gap-3 md:grid-cols-2">
              {previewCourses.slice(0, PREVIEW_ROWS).map(({ course, count, firstOrder }) => (
                <li key={course.id} className="flex">
                  <Link
                    href={routes.previewLesson(course.slug, firstOrder)}
                    className="group flex w-full items-center gap-3 rounded-2xl border-2 border-foreground/12 bg-card p-3 pr-4 transition-[border-color,box-shadow,translate] hover:-translate-y-0.5 hover:border-foreground hover:shadow-sticker focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 active:shadow-none"
                  >
                    <CourseThumbnail course={course} className="w-24 shrink-0 rounded-xl sm:w-28" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="line-clamp-2 leading-snug font-semibold">{course.title}</span>
                      <span className="text-sm text-muted-foreground">
                        {count} dari {course.lessonCount} pertemuan gratis
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-sm font-semibold text-primary group-hover:underline sm:inline">
                      Buka gratis
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {previewCourses.length > PREVIEW_ROWS && (
              <p className="mt-3 text-sm text-muted-foreground">
                Masih ada {previewCourses.length - PREVIEW_ROWS} kelas lain dengan
                pertemuan gratis. Buka kelasnya dari katalog di bawah.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** The rest of BelajarYuk!!: who teaches, and the other programs. */
function MoreFromUs() {
  return (
    <section aria-label="Lainnya dari BelajarYuk!!" className="border-t-2 border-foreground/10 bg-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-10 sm:py-12 md:grid-cols-2">
        <Link
          href={routes.teachers}
          className="group flex flex-col gap-1 rounded-2xl border-2 border-foreground bg-background p-5 transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-sticker focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 active:shadow-none"
        >
          <span className="font-display text-2xl font-bold">Kenali pengajarnya</span>
          <span className="text-muted-foreground">
            Siapa yang memandu sesi live, mapel dan jenjang yang mereka ajar.
          </span>
        </Link>
        <Link
          href={routes.otherPrograms}
          className="group flex flex-col gap-1 rounded-2xl border-2 border-foreground bg-background p-5 transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-sticker focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 active:shadow-none"
        >
          <span className="font-display text-2xl font-bold">BelajarYuk!! Agama dan Tahsin &amp; Tahfidz</span>
          <span className="text-muted-foreground">
            Program ngaji dan belajar agama, offline di tempat atau online dari rumah.
          </span>
        </Link>
      </div>
    </section>
  );
}

/**
 * The real path from catalog to lesson, with the real payment windows. Laid out
 * as a ledger, not icon cards: the steps are text and the numbers lead.
 */
function HowBuyingWorks() {
  const steps = [
    {
      title: "Pilih kelas, lihat harganya",
      body: "Harga di kartu kelas adalah harga kelasnya. Biaya metode bayar (jika ada) ditunjukkan sebelum kamu membayar.",
    },
    {
      title: "Bayar dengan cara yang kamu punya",
      body: `QRIS berlaku ${PAYMENT_WINDOW_MINUTES.qris} menit, kartu ${PAYMENT_WINDOW_MINUTES.card} menit, virtual account ${PAYMENT_WINDOW_MINUTES.va / 60} jam. Lewat batas? Pesan lagi dari riwayat, tidak perlu mulai dari nol.`,
    },
    {
      title: "Kelas terbuka sendiri",
      body: "Sistem membaca status pembayaran otomatis. Begitu lunas, kelas muncul di Kelas Saya lengkap dengan jadwal dan cara bergabung ke setiap pertemuan. Rekaman pertemuan menyusul setelah sesi selesai.",
    },
  ];

  return (
    <section
      aria-labelledby="how-heading"
      className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14"
    >
      <h2 id="how-heading" className="text-3xl leading-tight font-bold text-balance sm:text-4xl">
        Dari pilih kelas sampai <Swoosh>belajar</Swoosh>, tanpa menunggu admin.
      </h2>
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="grid grid-cols-[3rem_1fr] gap-x-4 border-t-2 border-foreground/12 py-5 first:border-t-0 first:pt-0 sm:grid-cols-[4rem_1fr]"
          >
            <span className="font-display text-4xl leading-none font-bold text-violet sm:text-5xl">
              {index + 1}
            </span>
            <div>
              <h3 className="text-xl font-semibold">{step.title}</h3>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
