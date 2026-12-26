import { Swoosh } from "@/components/brand/swoosh";
import { SampleQuiz } from "@/components/quiz/sample-quiz";
import type { Course } from "@/lib/courses/types";
import type { SampleQuizData } from "@/lib/quiz/queries";

import { BuyButton } from "./purchase-card";

/** "Coba Kuis Contoh Gratis" on the course page (PRD features 10-12). */
export function SampleQuizSection({
  course,
  sample,
  signedIn,
}: {
  course: Course;
  sample: SampleQuizData;
  signedIn: boolean;
}) {
  return (
    <section
      id="kuis-contoh"
      aria-labelledby="sample-quiz-heading"
      className="scroll-mt-20 rounded-3xl border-2 border-foreground bg-secondary px-4 py-6 sm:p-7"
    >
      <h2 id="sample-quiz-heading" className="text-2xl font-semibold sm:text-3xl">
        Coba Kuis Contoh <Swoosh>Gratis</Swoosh>
      </h2>
      <p className="mt-4 mb-5">
        {sample.quiz.questions.length} soal dari {sample.quiz.title}. Tanpa login, nilai dan pembahasannya langsung
        keluar.
      </p>
      <SampleQuiz
        quiz={sample.quiz}
        slug={course.slug}
        quizCount={sample.quizCount}
        buyButton={<BuyButton course={course} signedIn={signedIn} className="w-full sm:w-auto" />}
      />
    </section>
  );
}
