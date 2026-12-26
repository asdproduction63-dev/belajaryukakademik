import { ArrowRight, ChevronDown, PlayCircle } from "lucide-react";
import Link from "next/link";

import type { Lesson } from "@/lib/courses/types";

import {
  LessonCard,
  LessonNumber,
  LessonTitle,
  type UnlockContext,
} from "./lesson-card";

/** `previewHref` links to the dedicated free-preview page when the course has previews. */
export function LessonList({
  lessons,
  previewHref,
  unlock,
}: {
  lessons: Lesson[];
  previewHref?: string;
  unlock?: Omit<UnlockContext, "hasPreviews">;
}) {
  const previews = lessons.filter((lesson) => lesson.isPreview).length;
  const unlockContext = unlock && { ...unlock, hasPreviews: previews > 0 };

  return (
    <section aria-labelledby="lessons-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="lessons-heading" className="text-2xl font-bold">
          Daftar pertemuan
        </h2>
        {lessons.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {lessons.length} pertemuan
            {previews > 0 && ` · ${previews} bisa dicoba gratis`}
          </p>
        )}
      </div>
      {previews > 0 && previewHref && (
        <Link
          href={previewHref}
          className="inline-flex w-fit items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Buka halaman materi gratis
          <ArrowRight className="size-4" />
        </Link>
      )}

      {lessons.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
          Daftar pertemuan sedang disiapkan.
        </p>
      ) : (
        <ol className="divide-y overflow-hidden rounded-3xl border-2 border-foreground bg-card">
          {lessons.map((lesson) =>
            lesson.isPreview ? (
              <PreviewLesson key={lesson.id} lesson={lesson} />
            ) : (
              <li key={lesson.id}>
                <LessonCard lesson={lesson} unlock={unlockContext} />
              </li>
            ),
          )}
        </ol>
      )}
    </section>
  );
}

function PreviewLesson({ lesson }: { lesson: Lesson }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted [&::-webkit-details-marker]:hidden">
          <LessonNumber value={lesson.orderIndex} />
          <LessonTitle lesson={lesson} />
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="flex flex-col gap-3 px-4 pb-4 sm:pl-14">
          {lesson.videoUrl && (
            // Mock videos have no real source yet; this marks where the player goes.
            <div className="flex aspect-video items-center justify-center rounded-lg bg-foreground/90 text-background">
              <PlayCircle className="size-12" strokeWidth={1.25} />
              <span className="sr-only">Video pratinjau</span>
            </div>
          )}
          {lesson.content && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {lesson.content}
            </p>
          )}
        </div>
      </details>
    </li>
  );
}
