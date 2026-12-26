import Link from "next/link";
import { Suspense } from "react";

import { Sparkle, Swoosh } from "@/components/brand/swoosh";
import { CatalogEmptyState } from "@/components/course/catalog-empty-state";
import { CourseCatalog } from "@/components/course/course-catalog";
import { CourseDeck } from "@/components/course/course-grid";
import { LiveSessions } from "@/components/course/live-sessions";
import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { PriceTag } from "@/components/course/price-tag";
import { FILTER_PARAM } from "@/lib/courses/filters";
import { getPreviewSummary, getPublishedCourses } from "@/lib/courses/queries";
import { getSampleQuizCourseIds } from "@/lib/quiz/queries";
import { routes } from "@/lib/routes";
import { formatRupiah } from "@/lib/format";
import { LEVELS, type Course, type Level } from "@/lib/courses/types";
import { PAYMENT_WINDOW_MINUTES } from "@/lib/payments/types";
import { cn } from "@/lib/utils";

/** SMA is indigo everywhere else; on the indigo band its card flips to paper with indigo ink. */
const LEVEL_CARD: Record<Level, string> = {
  SD: "bg-kunyit text-kunyit-foreground",
  SMP: "bg-violet text-paper",
  SMA: "bg-paper text-primary",
};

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
      <Opening levels={levels} hasFree={hasFree} />

      <section id="katalog" aria-labelledby="catalog-heading" className="scroll-mt-16">
        <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <h2 id="catalog-heading" className="mb-5 text-3xl font-bold sm:text-4xl">
            {courses.length > 0 ? "Geser, pilih" : "Pilih"} <Swoosh>kelasmu</Swoosh>.
          </h2>
          {courses.length === 0 ? (
            <CatalogEmptyState />
          ) : (
            // Filters read the URL on the client; the prerendered fallback is the full deck.
            <Suspense fallback={<CourseDeck courses={courses} label="Kartu kelas" />}>
              <CourseCatalog courses={courses} />
            </Suspense>
          )}
        </div>
      </section>

      {/* Request-time: which sessions are live depends on the clock. */}
      <Suspense fallback={null}>
        <LiveSessions />
      </Suspense>

      <FreeToTry freeCourses={freeCourses} previewCourses={previewCourses} />

      <HowBuyingWorks />
      <MoreFromUs />
    </main>
  );
}

/**
 * The promise, and the three levels as a hand of cards. Each card opens the
 * deck below on its level, so the first tap already narrows the choice.
 */
function Opening({ levels, hasFree }: { levels: ReturnType<typeof levelSummary>; hasFree: boolean }) {
  return (
    <section className="band-indigo overflow-hidden border-b-2 border-foreground bg-primary text-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-9 px-4 pt-9 pb-12 sm:pt-14 sm:pb-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-10">
        <div className="min-w-0">
          <h1 className="text-[2.6rem] leading-[1.02] font-bold text-balance sm:text-6xl lg:text-[4.1rem]">
            Kelas SD, SMP, SMA dengan harga yang <Swoosh>jelas</Swoosh> dari awal.
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-paper/90 sm:text-lg">
            Belajar live di Ruang BelajarYuk, Zoom, atau Google Meet, dan putar ulang rekamannya kapan saja. Bayar
            lewat QRIS, transfer bank, atau kartu.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="#katalog"
              className="inline-flex h-12 items-center rounded-xl border-2 border-foreground bg-paper px-5 font-semibold text-foreground shadow-sticker transition-[translate,box-shadow] hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-paper focus-visible:outline-none active:translate-px active:shadow-none"
            >
              Pilih kelas
            </a>
            {hasFree && (
              <a
                href="#gratis"
                className="inline-flex min-h-12 items-center rounded-md font-semibold underline underline-offset-4 hover:decoration-2 focus-visible:ring-3 focus-visible:ring-paper focus-visible:outline-none"
              >
                Coba yang gratis dulu
              </a>
            )}
          </div>
        </div>

        <nav aria-label="Pilih jenjang" className="relative mx-auto flex w-full max-w-md min-w-0 justify-center gap-1 px-2 pt-3 pb-2">
          <Sparkle className="absolute -top-4 right-1 size-8 text-[#c4b5fd] sm:size-10" />
          {levels.map(({ level, count, from }, index) => (
            <Link
              key={level}
              href={`/?${FILTER_PARAM.level}=${level}#katalog`}
              aria-label={`${level}, ${LEVEL_NOTE[level]}: ${count} kelas${from !== null ? `, mulai ${from === 0 ? "gratis" : formatRupiah(from)}` : ""}`}
              className={cn(
                "relative flex aspect-[5/8] w-[32%] flex-col justify-between rounded-2xl border-2 border-foreground p-2.5 outline-4 -outline-offset-6 outline-paper transition-[translate,rotate] duration-300 hover:z-10 hover:-translate-y-3 hover:rotate-0 focus-visible:z-10 focus-visible:-translate-y-3 focus-visible:rotate-0 focus-visible:ring-4 focus-visible:ring-paper sm:rounded-3xl sm:p-4",
                LEVEL_CARD[level],
                index === 0 && "-rotate-6 translate-y-3",
                index === 1 && "z-[1]",
                index === 2 && "rotate-6 translate-y-3",
              )}
            >
              <span className="p-1 font-display text-3xl leading-none font-bold sm:text-[2.75rem]">{level}</span>
              <span className="flex flex-col gap-1 p-1">
                <span className="text-xs leading-tight font-medium sm:text-sm">{LEVEL_NOTE[level]}</span>
                {from !== null ? (
                  <span className="flex flex-col">
                    <span className="text-xs">{count} kelas, mulai</span>
                    <PriceTag amount={from} className="font-display text-base leading-tight sm:text-xl" />
                  </span>
                ) : (
                  <span className="text-xs">Belum ada kelas</span>
                )}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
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
    <section id="gratis" aria-labelledby="free-heading" className="scroll-mt-16 border-y-2 border-foreground bg-secondary">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
        <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
          <h2 id="free-heading" className="text-3xl font-bold sm:text-4xl">
            Coba dulu, <Swoosh>gratis</Swoosh>.
          </h2>
          <p className="max-w-2xl leading-relaxed">
            Tanpa bayar dan tanpa kartu. Kelas gratis cukup daftar akun; pertemuan
            pratinjau bahkan bisa dibuka tanpa akun.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-10">
        {/* The menu always links here, so the section stays when nothing is free yet. */}
        {freeCourses.length === 0 && previewCourses.length === 0 && (
          <p className="rounded-3xl border-2 border-dashed border-foreground/30 p-6 leading-relaxed">
            Belum ada kelas atau pertemuan gratis. Begitu tersedia, daftarnya muncul di sini.
          </p>
        )}
        {freeCourses.length > 0 && (
          <div>
            <h3 className="mb-3 font-display text-xl font-semibold">
              Kelas gratis penuh · {freeCourses.length} kelas
            </h3>
            <CourseDeck courses={freeCourses} label="Kelas gratis" />
          </div>
        )}

        {previewCourses.length > 0 && (
          <div>
            <h3 className="mb-3 font-display text-xl font-semibold">
              Pertemuan gratis dari kelas berbayar
            </h3>
            <ul className="overflow-hidden rounded-3xl border-2 border-foreground bg-card">
              {previewCourses.slice(0, PREVIEW_ROWS).map(({ course, count, firstOrder }) => (
                <li key={course.id} className="border-foreground/12 not-first:border-t-2">
                  <Link
                    href={routes.previewLesson(course.slug, firstOrder)}
                    className="group flex w-full items-center gap-4 p-3 pr-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset sm:pr-5"
                  >
                    <CourseThumbnail course={course} className="aspect-[6/5] w-24 shrink-0 rounded-xl sm:aspect-[16/9] sm:w-40" />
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
              <p className="mt-3 text-sm">
                Masih ada {previewCourses.length - PREVIEW_ROWS} kelas lain dengan
                pertemuan gratis. Buka kelasnya dari kartu di atas.
              </p>
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );
}

/** The rest of BelajarYuk!!: who teaches, and the other programs. */
function MoreFromUs() {
  return (
    <section aria-label="Lainnya dari BelajarYuk!!" className="border-t-2 border-foreground bg-paper">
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
