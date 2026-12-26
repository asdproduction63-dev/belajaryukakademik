"use client";

import { Button } from "@/components/ui/button";
import type { SampleQuizResponse } from "@/lib/quiz/client";
import type { PublicQuiz } from "@/lib/quiz/types";

import { QuizRunner } from "./quiz-runner";

/** The free sample on the course page: no sign-in, and the way to buy after the result. */
export function SampleQuiz({
  quiz,
  slug,
  quizCount,
  buyButton,
}: {
  quiz: PublicQuiz;
  slug: string;
  /** Published quizzes in the full course. */
  quizCount: number;
  buyButton: React.ReactNode;
}) {
  return (
    <QuizRunner<SampleQuizResponse>
      quiz={quiz}
      endpoint={`/api/courses/${slug}/kuis-contoh`}
      after={({ result }, retry) => (
        <>
          <p>
            {result.passed ? "Dasarnya sudah kamu pegang." : "Tidak apa-apa, materi ini dibahas di kelasnya."} Di
            kelas penuh ada {quizCount} kuis lengkap dan sertifikat atas namamu.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {buyButton}
            <Button type="button" variant="outline" onClick={retry} className="h-12 text-base max-sm:w-full">
              Ulangi kuis contoh
            </Button>
          </div>
        </>
      )}
    />
  );
}
