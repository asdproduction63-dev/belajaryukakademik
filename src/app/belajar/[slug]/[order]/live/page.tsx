import { ArrowLeft, CalendarClock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { LiveRoomView } from "@/components/live/live-room";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { findLiveRoom } from "@/lib/live/room";
import { formatSchedule } from "@/lib/meetings";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Ruang Live",
  robots: { index: false },
};

/**
 * The live session of one lesson as a video call on this site. Owners of the
 * course, its teachers and admins only; outside the opening hours it shows when to come back.
 */
export default async function LiveRoomPage({
  params,
}: PageProps<"/belajar/[slug]/[order]/live">) {
  await connection();
  const { slug, order } = await params;
  const user = await getSessionUser();
  const result = user ? await findLiveRoom(user, slug, Number(order)) : null;
  if (!result || (!result.ok && result.reason === "no_access")) {
    return (
      <ClassroomLockedScreen
        slug={slug}
        signedIn={user !== null}
        returnTo={`/belajar/${slug}/${order}/live`}
      />
    );
  }
  if (!result.ok) notFound();

  const { room } = result;
  // Admins and teachers may not own the course: each goes back to their own page.
  const back = {
    admin: { href: routes.adminCourseLessons(room.courseId), label: "Kembali ke panel admin" },
    teacher: { href: routes.teacherPanel, label: "Kembali ke Panel guru" },
    student: { href: routes.learnLesson(slug, room.orderIndex), label: "Kembali ke pertemuan" },
  }[room.role];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16">
      <Link
        href={back.href}
        className="mt-2 inline-flex min-h-11 max-w-full items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        <span className="line-clamp-1">{room.courseTitle}</span>
      </Link>
      <header className="mt-2 mb-5 flex flex-col gap-1.5">
        <p className="text-sm text-muted-foreground">
          Pertemuan {room.orderIndex} · {formatSchedule(room.startsAt)}
        </p>
        <h1 className="text-2xl font-bold leading-tight text-balance sm:text-3xl">{room.lessonTitle}</h1>
      </header>

      {room.phase === "open" ? (
        <LiveRoomView
          apiUrl={`/api/kelas-saya/${slug}/live/${room.orderIndex}`}
          isHost={room.isHost}
        />
      ) : (
        <section className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
          <CalendarClock aria-hidden className="size-8 text-violet" />
          <h2 className="text-xl font-bold">
            {room.phase === "early" ? "Ruang belum dibuka" : "Sesi live sudah selesai"}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {room.phase === "early"
              ? `Kamu bisa masuk mulai ${formatSchedule(room.opensAt)}, 15 menit sebelum sesi dimulai.`
              : "Materi pertemuan ini tetap bisa dibuka dari ruang belajar."}
          </p>
          {room.phase === "early" ? (
            // A full load, so the server checks the clock again.
            <a href={routes.liveRoom(slug, room.orderIndex)} className={buttonVariants({ variant: "outline" })}>
              Periksa lagi
            </a>
          ) : (
            <Link href={back.href} className={buttonVariants({ variant: "outline" })}>
              {back.label}
            </Link>
          )}
        </section>
      )}
    </main>
  );
}
