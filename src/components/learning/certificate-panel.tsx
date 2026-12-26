import Link from "next/link";

import { Swoosh } from "@/components/brand/swoosh";
import { buttonVariants } from "@/components/ui/button";
import { formatIssueDate } from "@/lib/certificates/format";
import type { Classroom } from "@/lib/learning/classroom";
import { routes } from "@/lib/routes";

import { ProgressBar } from "./progress-bar";

const todo =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline sm:min-h-8";

/** Certificate of this course: issued, or exactly what is left to earn it (PRD feature 9). */
export function CertificatePanel({ classroom }: { classroom: Classroom }) {
  const { course, lessons, completedLessons, certificate, quizzes } = classroom;
  if (certificate.code && certificate.issuedAt !== null) {
    return (
      <section
        aria-labelledby="certificate-heading"
        className="flex flex-col gap-3 rounded-2xl border-2 border-foreground/10 bg-paper p-4 sm:p-5"
      >
        <h2 id="certificate-heading" className="text-2xl font-semibold">
          <Swoosh>Sertifikatmu</Swoosh> sudah terbit
        </h2>
        <p>
          Semua pertemuan selesai dan semua kuis lulus. Terbit {formatIssueDate(certificate.issuedAt)}.
        </p>
        <Link
          href={routes.certificate(certificate.code)}
          className={buttonVariants({ className: "h-11 text-base sm:self-start" })}
        >
          Buka sertifikat
        </Link>
      </section>
    );
  }

  const lessonsLeft = lessons.filter((lesson) => !lesson.done);
  const quizzesLeft = quizzes.filter((quiz) => !quiz.passed);
  return (
    <section
      aria-labelledby="certificate-heading"
      className="flex flex-col gap-4 rounded-2xl border-2 border-foreground/10 bg-paper p-4 sm:p-5"
    >
      <h2 id="certificate-heading" className="text-lg font-semibold">
        Menuju sertifikat
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <ProgressBar label={`Progres ${course.title}`} completed={completedLessons} total={lessons.length} />
        {quizzes.length > 0 && (
          <ProgressBar
            label={`Kuis lulus ${course.title}`}
            completed={certificate.passedQuizCount}
            total={quizzes.length}
            unit="kuis lulus"
          />
        )}
      </div>
      {quizzes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Kuis kelas ini sedang disiapkan pengajar. Sertifikat terbit setelah semua pertemuan selesai dan kuisnya
          lulus.
        </p>
      ) : (
        <div>
          <p className="text-sm font-semibold">Yang belum:</p>
          <ul>
            {/* A long course would push the lesson list far down; the next one is what matters. */}
            {lessonsLeft.length > 0 && (
              <li>
                <Link href={routes.learnLesson(course.slug, lessonsLeft[0].orderIndex)} className={todo}>
                  Selesaikan pertemuan {lessonsLeft[0].orderIndex}
                  {lessonsLeft.length > 1 && `, dan ${lessonsLeft.length - 1} pertemuan lain`}
                </Link>
              </li>
            )}
            {quizzesLeft.map((quiz) => (
              <li key={quiz.lessonId}>
                <Link href={routes.learnQuiz(course.slug, quiz.orderIndex)} className={todo}>
                  Luluskan {quiz.title} (pertemuan {quiz.orderIndex})
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
