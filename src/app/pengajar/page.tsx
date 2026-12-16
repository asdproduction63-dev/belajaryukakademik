import type { Metadata } from "next";
import Link from "next/link";

import { Swoosh } from "@/components/brand/swoosh";
import { LevelBadge } from "@/components/course/level-badge";
import { TeacherAvatar } from "@/components/teachers/teacher-avatar";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { getPublishedTeachers } from "@/lib/teachers/queries";
import type { Teacher } from "@/lib/teachers/types";

export const metadata: Metadata = {
  title: "Pengajar",
  description:
    "Kenali pengajar kelas online SD, SMP, dan SMA BelajarYuk!! Akademik: mata pelajaran, jenjang, dan cara mengajarnya.",
};

/** Public profiles, in the order the admin set. Only what each teacher agreed to show. */
export default async function TeachersPage() {
  const teachers = await getPublishedTeachers();

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-8 sm:pt-14 sm:pb-10">
        <h1 className="max-w-3xl text-[2.2rem] leading-[1.05] font-bold text-balance sm:text-5xl">
          Yang mengajar di <Swoosh>kelas</Swoosh> kami.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Setiap pertemuan live dipandu langsung oleh pengajar di bawah ini, di
          Ruang BelajarYuk atau lewat Zoom dan Google Meet. Rekamannya bisa kamu
          putar ulang kapan saja.
        </p>
      </section>

      <section
        aria-label="Daftar pengajar"
        className="border-y-2 border-foreground/10 bg-paper"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
          {teachers.length === 0 ? (
            <EmptyTeachers />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">
              {teachers.map((teacher) => (
                <li key={teacher.id} className="flex">
                  <TeacherCard teacher={teacher} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:py-14">
        <p className="max-w-xl font-display text-2xl leading-snug font-semibold text-balance">
          Mau coba diajar dulu sebelum membeli? Banyak kelas punya pertemuan gratis.
        </p>
        <Link href={routes.freeSection} className={buttonVariants({ className: "h-12 px-5 text-base" })}>
          Lihat kelas gratis
        </Link>
      </section>
    </main>
  );
}

function TeacherCard({ teacher }: { teacher: Teacher }) {
  return (
    <article className="flex w-full flex-col gap-4 rounded-2xl border-2 border-foreground/12 bg-card p-5 sm:flex-row sm:gap-5">
      <TeacherAvatar teacher={teacher} className="size-24 text-3xl sm:size-28" />
      <div className="flex min-w-0 flex-col gap-2">
        <div>
          <h2 className="text-xl leading-tight font-bold">{teacher.name}</h2>
          <p className="mt-0.5 text-sm font-medium text-muted-foreground">{teacher.headline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {teacher.levels.map((level) => (
            <LevelBadge key={level} level={level} />
          ))}
          {teacher.subjects.map((subject) => (
            <span
              key={subject}
              className="inline-flex h-6 items-center rounded-md border-2 border-foreground/12 px-2 text-xs font-semibold"
            >
              {subject}
            </span>
          ))}
        </div>
        <p className="leading-relaxed">{teacher.bio}</p>
        {teacher.education && (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Pendidikan:</span> {teacher.education}
          </p>
        )}
      </div>
    </article>
  );
}

function EmptyTeachers() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-6 text-center">
      <h2 className="text-2xl font-bold">Profil pengajar sedang disiapkan</h2>
      <p className="text-muted-foreground">
        Kami sedang meminta izin para pengajar untuk menampilkan profilnya. Sambil
        menunggu, kamu bisa melihat kelas dan mencoba pertemuan gratisnya.
      </p>
      <Link href={routes.catalog} className={buttonVariants({ variant: "outline", className: "mt-2 h-11" })}>
        Lihat katalog kelas
      </Link>
    </div>
  );
}
