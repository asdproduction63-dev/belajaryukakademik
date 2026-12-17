import { GraduationCap, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Swoosh } from "@/components/brand/swoosh";
import { ChangePasswordForm } from "@/components/guru/change-password-form";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { formatSchedule } from "@/lib/meetings";
import { routes } from "@/lib/routes";
import { listTeachingCourses, type TeachingSession } from "@/lib/teaching/repository";

export const metadata: Metadata = {
  title: "Panel guru",
  robots: { index: false },
};

/**
 * The teacher panel: the live sessions of the courses an admin gave this guru,
 * and the account's own password change. Course content and teacher profiles
 * stay in the admin panel.
 */
export default async function TeacherPanelPage() {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.teacherPanel));
  if (user.role === "admin") redirect(routes.admin);
  if (user.role !== "guru") redirect(routes.account);
  const courses = await listTeachingCourses(user.id);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-16">
      <h1 className="text-3xl leading-tight font-bold">
        <Swoosh>Panel guru</Swoosh>
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Halo, {user.name}. Pimpin sesi live kelasmu dari sini. Jadwal, materi,
        dan profil guru diatur admin.
      </p>

      <section className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl p-5 border-2 border-foreground/10">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <GraduationCap className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <SignOutButton />
      </section>

      <section aria-labelledby="sessions-heading" className="mt-6">
        <h2 id="sessions-heading" className="text-lg font-semibold">Sesi live kelasmu</h2>
        {courses.length === 0 ? (
          <p className="mt-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-8 text-center text-sm text-muted-foreground">
            Kamu belum ditugaskan ke kelas mana pun. Minta admin menambahkanmu di kelas yang kamu ajar.
          </p>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {courses.map((course) => (
              <div key={course.id} className="rounded-2xl border-2 border-foreground/10 p-4">
                <p className="text-sm text-muted-foreground">{course.level} · {course.subject}</p>
                <h3 className="leading-snug font-semibold">{course.title}</h3>
                {course.sessions.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">Belum ada sesi live yang dijadwalkan.</p>
                ) : (
                  <ul className="mt-3 divide-y border-t">
                    {course.sessions.map((session) => (
                      <li key={session.orderIndex} className="flex flex-col gap-2 py-3 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <div className="min-w-0 text-sm">
                          <p className="font-medium">Pertemuan {session.orderIndex}: {session.title}</p>
                          <p className="text-muted-foreground">{formatSchedule(session.startsAt)} · {session.platform}</p>
                        </div>
                        <JoinLink session={session} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section
        aria-labelledby="password-heading"
        className="mt-6 rounded-2xl p-5 border-2 border-foreground/10"
      >
        <h2 id="password-heading" className="text-lg font-semibold">
          Ubah kata sandi
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Masukkan kata sandi sekarang, lalu kata sandi baru. Sesi di perangkat
          lain akan keluar.
        </p>
        <div className="mt-4">
          <ChangePasswordForm />
        </div>
      </section>
    </main>
  );
}

function JoinLink({ session }: { session: TeachingSession }) {
  const className = buttonVariants({ className: "max-sm:w-full" });
  const label = `pertemuan ${session.orderIndex}, ${session.title}`;
  return session.joinUrl.startsWith("/") ? (
    <Link href={session.joinUrl} aria-label={`Masuk ruang live: ${label}`} className={className}>
      <Video aria-hidden />
      Masuk ruang live
    </Link>
  ) : (
    <a
      href={session.joinUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Buka ${session.platform}: ${label} (tab baru)`}
      className={className}
    >
      <Video aria-hidden />
      Buka {session.platform}
    </a>
  );
}
