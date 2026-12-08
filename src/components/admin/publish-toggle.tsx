"use client";

import { useState, useTransition } from "react";

import { setPublished as savePublished } from "@/lib/admin/courses-client";
import { cn } from "@/lib/utils";

/**
 * Show or hide a course in the catalog (PRD feature 14). Flips at once and
 * flips back with the reason when the server refuses.
 */
export function PublishToggle({
  courseId,
  courseTitle,
  initial,
}: {
  courseId: string;
  courseTitle: string;
  initial: boolean;
}) {
  const [published, setPublished] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    const next = !published;
    setPublished(next);
    setError(null);
    startTransition(async () => {
      const result = await savePublished(courseId, next);
      if (!result.ok) {
        setPublished(!next);
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex flex-col gap-1 sm:items-end">
      <button
        type="button"
        role="switch"
        aria-checked={published}
        aria-label={`Tampilkan di katalog: ${courseTitle}`}
        aria-busy={pending || undefined}
        disabled={pending}
        onClick={toggle}
        className="group inline-flex min-h-11 items-center gap-2.5 rounded-lg text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-wait sm:min-h-9"
      >
        <span
          aria-hidden
          className={cn(
            "relative h-6 w-10 shrink-0 rounded-full transition-colors",
            published ? "bg-primary" : "bg-input",
            pending && "opacity-60",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 size-5 rounded-full bg-background shadow-sm transition-transform",
              published && "translate-x-4",
            )}
          />
        </span>
        <span className={published ? "text-foreground" : "text-muted-foreground"}>
          {published ? "Tayang" : "Disembunyikan"}
        </span>
      </button>
      {error && (
        <p role="alert" className="max-w-64 text-xs text-destructive sm:text-right">
          {error}
        </p>
      )}
    </div>
  );
}
