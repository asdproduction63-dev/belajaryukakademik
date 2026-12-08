import { PlayCircle } from "lucide-react";

import type { Lesson } from "@/lib/courses/types";

/**
 * Video area for a lesson. Real http(s) sources play in a native player;
 * mock sources (mock://) show a placeholder until storage is wired up.
 */
export function LessonPlayer({
  lesson,
}: {
  lesson: Pick<Lesson, "title" | "videoUrl">;
}) {
  if (!lesson.videoUrl) return null;

  if (/^https?:\/\//.test(lesson.videoUrl)) {
    return (
      <video
        src={lesson.videoUrl}
        controls
        controlsList="nodownload"
        preload="metadata"
        playsInline
        aria-label={`Video: ${lesson.title}`}
        className="aspect-video w-full rounded-2xl bg-black"
      />
    );
  }

  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl bg-foreground/90 text-background">
      <PlayCircle aria-hidden className="size-14" strokeWidth={1.25} />
      <p className="px-6 text-center text-sm text-background/80">
        Video contoh untuk {lesson.title}
      </p>
    </div>
  );
}
