import { CalendarClock, Video } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { NextLive } from "@/lib/learning/my-courses";
import { formatSchedule } from "@/lib/meetings";
import { cn } from "@/lib/utils";

/**
 * The next live session of an owned course and the button that opens it: the
 * room on this site, or Zoom or Google Meet in a new tab. Shown on Kelas Saya and in the classroom.
 */
export function NextLivePanel({
  live,
  courseTitle,
  className,
}: {
  live: NextLive;
  courseTitle: string;
  className?: string;
}) {
  const inSite = live.joinUrl.startsWith("/");
  const buttonClass = buttonVariants({
    className: "h-11 w-full shrink-0 text-base sm:h-9 sm:w-fit sm:px-4 sm:text-sm",
  });
  return (
    <div className={cn("flex flex-col gap-2 rounded-xl bg-secondary p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4", className)}>
      <p className="flex min-w-0 items-start gap-2 text-sm">
        <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-violet" />
        <span className="min-w-0">
          <span className="font-semibold">
            Live via {live.platform} · Pertemuan {live.orderIndex}
          </span>
          <span className="block">{live.title}</span>
          <span className="block text-muted-foreground">{formatSchedule(live.startsAt)}</span>
        </span>
      </p>
      {inSite ? (
        <Link
          href={live.joinUrl}
          aria-label={`Masuk ruang live: pertemuan ${live.orderIndex} ${courseTitle}`}
          className={buttonClass}
        >
          <Video aria-hidden />
          Masuk ruang live
        </Link>
      ) : (
        <a
          href={live.joinUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Gabung via ${live.platform}: pertemuan ${live.orderIndex} ${courseTitle} (tab baru)`}
          className={buttonClass}
        >
          <Video aria-hidden />
          Gabung via {live.platform}
        </a>
      )}
    </div>
  );
}
