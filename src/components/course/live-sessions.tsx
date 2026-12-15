import { CalendarClock, Radio } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { getLiveBoard, type ScheduledSession } from "@/lib/courses/queries";
import { formatSchedule } from "@/lib/meetings";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { CourseThumbnail } from "./course-thumbnail";
import { LevelBadge } from "./level-badge";

const MAX_CARDS = 6;
const UPCOMING_CARDS = 3;

const timeFormat = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/**
 * Home page: the live sessions running right now. When nothing is live, the
 * next few scheduled ones instead; hidden when there is neither. Cards open
 * the course page: the meeting link itself is only for students who own it.
 */
export async function LiveSessions() {
  await connection();
  const { now, live, upcoming } = await getLiveBoard();
  const isLive = live.length > 0;
  const shown = isLive ? live.slice(0, MAX_CARDS) : upcoming.slice(0, UPCOMING_CARDS);
  if (shown.length === 0) return null;

  return (
    <section id="live" aria-labelledby="live-heading" className="scroll-mt-20 border-t-2 border-foreground/10">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
        <div className="mb-6 flex flex-col gap-2 sm:mb-8">
          <p
            className={cn(
              "inline-flex items-center gap-2 self-start rounded-full border-2 border-foreground px-3 py-1 text-sm font-semibold",
              isLive ? "bg-[#fde2df] text-[#8a1c12]" : "bg-secondary text-secondary-foreground",
            )}
          >
            {isLive ? (
              <span aria-hidden className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-70" />
                <span className="relative inline-flex size-2.5 rounded-full bg-destructive" />
              </span>
            ) : (
              <CalendarClock aria-hidden className="size-4" />
            )}
            {isLive ? `${live.length} kelas sedang live` : "Belum ada yang live"}
          </p>
          <h2 id="live-heading" className="text-3xl font-bold sm:text-4xl">
            {isLive ? "Kelas yang sedang berlangsung" : "Jadwal live berikutnya"}
          </h2>
          <p className="max-w-2xl text-muted-foreground">
            {isLive
              ? "Sesi ini sedang berjalan lewat Zoom atau Google Meet. Sudah punya kelasnya? Gabung dari Kelas Saya."
              : "Belum ada sesi yang berjalan sekarang. Ini sesi live terdekat yang bisa kamu ikuti."}
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((session) => (
            <li key={`${session.course.id}-${session.orderIndex}`} className="flex">
              <SessionCard session={session} now={now} isLive={isLive} />
            </li>
          ))}
        </ul>

        {isLive && live.length > MAX_CARDS && (
          <p className="mt-3 text-sm text-muted-foreground">
            Dan {live.length - MAX_CARDS} kelas lain sedang live.
          </p>
        )}
      </div>
    </section>
  );
}

function SessionCard({ session, now, isLive }: { session: ScheduledSession; now: number; isLive: boolean }) {
  const { course } = session;
  const minutes = Math.max(1, Math.floor((now - session.startsAt) / 60_000));
  const via = session.platform ? ` via ${session.platform}` : "";

  return (
    <Link
      href={routes.course(course.slug)}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border-2 border-foreground bg-card transition-[box-shadow,translate] hover:-translate-y-0.5 hover:shadow-sticker focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 active:shadow-none"
    >
      <div className="relative">
        <CourseThumbnail course={course} className="border-b-2 border-foreground" />
        {isLive && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-md border-2 border-foreground bg-destructive px-2 py-0.5 text-xs font-bold tracking-wide text-paper">
            <Radio aria-hidden className="size-3.5" />
            LIVE
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <LevelBadge level={course.level} />
          <span className="text-sm text-muted-foreground">{course.subject}</span>
        </div>
        <h3 className="line-clamp-2 text-lg leading-snug font-semibold">{course.title}</h3>
        <p className="text-sm">
          <span className="font-semibold">Pertemuan {session.orderIndex}:</span> {session.lessonTitle}
        </p>
        <p className="mt-auto pt-1 text-sm text-muted-foreground">
          {isLive
            ? `Mulai ${timeFormat.format(session.startsAt)} WIB${via} · berjalan ${minutes} menit`
            : `${formatSchedule(session.startsAt)}${via}`}
        </p>
      </div>
    </Link>
  );
}
