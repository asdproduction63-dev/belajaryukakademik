"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { saveLessonDone } from "@/lib/learning/progress-client";

/**
 * Marks the lesson being viewed as done, or undoes it, and saves it. On success
 * the page refreshes so the lesson list and counts follow; on failure the state
 * stays as it was and says why. Moving on is left to the lesson navigation.
 */
export function LessonDoneButton({
  slug,
  order,
  initialDone,
}: {
  slug: string;
  order: number;
  initialDone: boolean;
}) {
  const router = useRouter();
  const [done, setDone] = useState(initialDone);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setError(null);
      const result = await saveLessonDone(slug, order, !done);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(result.done);
      router.refresh();
    });

  return (
    <section
      aria-label="Status pertemuan"
      className="flex flex-col gap-3 rounded-2xl bg-muted/60 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
    >
      <p aria-live="polite" className="flex items-center gap-2 text-sm">
        {done ? (
          <>
            <CheckCircle2
              aria-hidden
              className="size-5 shrink-0 text-emerald-600"
            />
            <span>
              <span className="font-medium">Pertemuan ini sudah selesai.</span>{" "}
              <button
                type="button"
                onClick={toggle}
                disabled={pending}
                // Padding grows the tap area to 44px; negative margin keeps the line height.
                className="-my-3 inline-block px-1 py-3 text-muted-foreground underline underline-offset-2 hover:text-foreground disabled:opacity-50"
              >
                Batalkan
              </button>
            </span>
          </>
        ) : (
          <span className="text-muted-foreground">
            Sudah paham materinya? Tandai selesai agar progresmu tercatat.
          </span>
        )}
      </p>

      {!done && (
        <Button
          type="button"
          onClick={toggle}
          disabled={pending}
          className="h-11 shrink-0 text-base sm:h-9 sm:text-sm"
        >
          {pending ? (
            <Loader2 aria-hidden className="animate-spin" />
          ) : (
            <CheckCircle2 aria-hidden />
          )}
          Tandai selesai
        </Button>
      )}

      {error && (
        <p role="alert" className="basis-full text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
