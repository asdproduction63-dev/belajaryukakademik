import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { QuizSummary } from "@/lib/quiz/types";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The quiz of the lesson being read: what it asks, how it went so far, and the way in. */
export function LessonQuizCard({ slug, quiz }: { slug: string; quiz: QuizSummary }) {
  const tried = quiz.attemptCount > 0;
  return (
    <section
      aria-labelledby="lesson-quiz-heading"
      className="flex flex-col gap-3 rounded-2xl border-2 border-foreground/10 bg-paper p-4 sm:p-5"
    >
      <h2 id="lesson-quiz-heading" className="text-lg font-semibold">
        {quiz.title}
      </h2>
      <p>
        {quiz.questionCount} soal pilihan ganda. Lulus dengan nilai minimal {quiz.passScore}. Boleh diulang.
      </p>
      {tried && (
        <p className={cn("text-sm font-semibold", quiz.passed ? "text-success" : "text-destructive")}>
          {quiz.passed ? "Sudah lulus" : "Belum lulus"}, nilai terbaik {quiz.bestScore} dari {quiz.attemptCount}{" "}
          percobaan.
        </p>
      )}
      <Link
        href={routes.learnQuiz(slug, quiz.orderIndex)}
        className={buttonVariants({
          variant: quiz.passed ? "outline" : "default",
          className: "h-11 text-base sm:self-start",
        })}
      >
        {quiz.passed ? "Kerjakan lagi" : tried ? "Ulangi Kuis" : "Mulai Kuis"}
      </Link>
    </section>
  );
}
