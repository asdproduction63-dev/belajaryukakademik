import { GraduationCap, Search } from "lucide-react";
import { Swoosh } from "@/components/brand/swoosh";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { buttonVariants } from "@/components/ui/button";
import { BandTitle, PageBand } from "@/components/page-band";
import { MyCourseCard } from "@/components/learning/my-course-card";
import { getSessionUser } from "@/lib/auth/session";
import { getMyCourses, groupByLevel, type MyCourse } from "@/lib/learning/my-courses";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Kelas Saya",
  robots: { index: false },
};

/** Every course the student owns, grouped by level (PRD feature 11, user flow step 8). */
export default async function MyCoursesPage({
  searchParams,
}: PageProps<"/kelas-saya">) {
  // Per-user data: wait for a request, never prerender. The session stub reads
  // no cookies yet, so nothing else marks this page as dynamic.
  await connection();
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.myCourses));

  const { baru } = await searchParams;
  const newSlug = typeof baru === "string" ? baru : undefined;
  const courses = await getMyCourses(user.id, { newSlug });
  const fresh = courses.filter((item) => item.isNew);
  const isFinished = (item: MyCourse) =>
    item.course.lessonCount > 0 && item.completedLessons >= item.course.lessonCount;
  // SD first, then by subject: the same order groupByLevel gives the API.
  const owned = groupByLevel(courses.filter((item) => !item.isNew)).flatMap((group) =>
    group.subjects.flatMap((sub) => sub.courses),
  );
  const active = owned.filter((item) => !isFinished(item));
  const done = owned.filter(isFinished);
  const finished = courses.filter(isFinished).length;

  return (
    <main className="flex-1">
      <PageBand>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
          <div>
            <BandTitle>
              Kelas <Swoosh>Saya</Swoosh>
            </BandTitle>
            {courses.length > 0 && (
              <p className="mt-4 text-paper/90">
                {courses.length} kelas
                {finished > 0 && ` · ${finished} sudah selesai`}
              </p>
            )}
          </div>
          {courses.length > 0 && (
            <Link
              href={routes.catalogSection}
              className={buttonVariants({ variant: "outline", className: "h-11 text-foreground" })}
            >
              <Search aria-hidden />
              Cari kelas lain
            </Link>
          )}
        </div>
      </PageBand>
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:pt-10">

      {courses.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-foreground/30 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <GraduationCap className="size-6" strokeWidth={2.25} />
          </span>
          <h2 className="text-2xl font-bold">Belum ada kelas di sini</h2>
          <p className="max-w-sm text-muted-foreground">
            Kelas yang kamu beli muncul di sini, lengkap dengan jadwal live,
            tombol masuk ruang pertemuan, dan rekamannya.
          </p>
          <Link
            href={routes.catalog}
            className={buttonVariants({
              size: "lg",
              className: "mt-2 h-11 px-6 text-base",
            })}
          >
            Cari kelas
          </Link>
        </section>
      ) : (
        <div className="flex flex-col gap-12">
          <CourseShelf id="baru" title="Baru saja dibeli" items={fresh} />
          <CourseShelf id="berjalan" title="Sedang dipelajari" items={active} />
          <CourseShelf id="selesai" title="Sudah selesai" items={done} />
        </div>
      )}
      </div>
    </main>
  );
}

function CourseShelf({ id, title, items }: { id: string; title: string; items: MyCourse[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="mb-4 text-2xl font-bold sm:text-3xl">
        {title}
      </h2>
      <div className={cn("grid gap-6", items.length > 1 && "lg:grid-cols-2")}>
        {items.map((item) => (
          <MyCourseCard key={item.course.id} item={item} wide={items.length === 1} />
        ))}
      </div>
    </section>
  );
}
