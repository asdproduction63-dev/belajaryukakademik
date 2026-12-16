import { GraduationCap, Search } from "lucide-react";
import { Swoosh } from "@/components/brand/swoosh";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { buttonVariants } from "@/components/ui/button";
import { MyCourseCard } from "@/components/learning/my-course-card";
import { getSessionUser } from "@/lib/auth/session";
import { getMyCourses, groupByLevel } from "@/lib/learning/my-courses";
import { routes } from "@/lib/routes";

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
  const groups = groupByLevel(courses.filter((item) => !item.isNew));
  const finished = courses.filter(
    (item) =>
      item.course.lessonCount > 0 &&
      item.completedLessons >= item.course.lessonCount,
  ).length;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">Kelas <Swoosh>Saya</Swoosh></h1>
          {courses.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {courses.length} kelas
              {finished > 0 && ` · ${finished} sudah selesai`}
            </p>
          )}
        </div>
        {courses.length > 0 && (
          <Link
            href={routes.catalog}
            className={buttonVariants({
              variant: "outline",
              className: "h-11 sm:h-8",
            })}
          >
            <Search aria-hidden />
            Cari kelas lain
          </Link>
        )}
      </header>

      {courses.length === 0 ? (
        <section className="mt-8 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <GraduationCap className="size-6" strokeWidth={2.25} />
          </span>
          <h2 className="font-semibold">Belum ada kelas di sini</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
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
        <div className="mt-6 flex flex-col gap-8">
          {fresh.length > 0 && (
            <section
              aria-labelledby="new-heading"
              className="flex flex-col gap-3"
            >
              <h2 id="new-heading" className="text-lg font-semibold">
                Baru saja dibeli
              </h2>
              {fresh.map((item) => (
                <MyCourseCard key={item.course.id} item={item} />
              ))}
            </section>
          )}
          {groups.map((group) => (
            <section
              key={group.level}
              aria-labelledby={`level-${group.level}`}
              className="flex flex-col gap-3"
            >
              <h2 id={`level-${group.level}`} className="text-lg font-semibold">
                {group.level}
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  {group.courses.length} kelas
                </span>
              </h2>
              {group.subjects.map((sub) => (
                <div key={sub.subject} className="flex flex-col gap-2">
                  <h3 className="text-sm font-medium text-muted-foreground">
                    {sub.subject}
                  </h3>
                  <div className="grid gap-3 md:grid-cols-2">
                    {sub.courses.map((item) => (
                      <MyCourseCard key={item.course.id} item={item} grouped />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
