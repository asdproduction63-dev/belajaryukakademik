import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { ClassroomQuiz } from "@/components/quiz/classroom-quiz";
import { BandTitle, PageBand } from "@/components/page-band";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { getPublishedCourseBySlug } from "@/lib/courses/queries";
import { getOwnedQuiz } from "@/lib/quiz/repository";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Kuis", robots: { index: false } };

/** The quiz of one lesson, for students who own the course (PRD features 1-5). */
export default async function LessonQuizPage({ params }: PageProps<"/belajar/[slug]/[order]/kuis">) {
  await connection();
  const { slug, order } = await params;
  const orderIndex = Number(order);
  const user = await getSessionUser();
  const [view, course] = await Promise.all([
    user ? getOwnedQuiz(user.id, slug, orderIndex) : null,
    getPublishedCourseBySlug(slug),
  ]);
  if (!user || !view || (!view.ok && view.reason === "not_owned")) {
    return (
      <ClassroomLockedScreen slug={slug} signedIn={user !== null} returnTo={`/belajar/${slug}/${order}/kuis`} />
    );
  }
  if (!view.ok && view.reason === "lesson_not_found") notFound();

  return (
    <main className="flex-1">
      <PageBand level={course?.level} back={{ href: routes.learnLesson(slug, orderIndex), label: "Kembali ke pertemuan" }} className="max-w-4xl">
        {view.ok ? (
          <>
            <BandTitle className="sm:text-4xl">{view.quiz.title}</BandTitle>
            <p className="mt-3">
              {view.quiz.questions.length} soal. Lulus dengan nilai minimal {view.quiz.passScore}. Tidak ada batas
              waktu.
            </p>
          </>
        ) : (
          <BandTitle className="sm:text-4xl">Kuis ini belum tersedia</BandTitle>
        )}
      </PageBand>
      <div className={cn("mx-auto w-full max-w-4xl px-4", !view.ok && "pb-16")}>
      {view.ok ? (
        <>
          <div className="mt-4 mb-5">
            {view.attempts.length > 0 && (
              <details className="text-sm">
                <summary className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                  Riwayat {view.attempts.length} percobaan
                </summary>
                <ol className="flex flex-col gap-1 pb-2 tabular-nums">
                  {view.attempts.map((attempt) => (
                    <li key={attempt.attemptNumber}>
                      Percobaan {attempt.attemptNumber}: nilai {attempt.score},{" "}
                      <span className={attempt.passed ? "text-success" : "text-destructive"}>
                        {attempt.passed ? "lulus" : "belum lulus"}
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </div>
          <ClassroomQuiz quiz={view.quiz} slug={slug} order={orderIndex} />
        </>
      ) : (
        <section className="mt-8 flex flex-col items-start gap-4">
          <p className="max-w-prose">
            Pengajar belum menerbitkan kuis untuk pertemuan ini. Kamu tetap bisa membuka materinya.
          </p>
          <Link href={routes.learn(slug)} className={buttonVariants({ className: "h-11 text-base" })}>
            Kembali ke ruang belajar
          </Link>
        </section>
      )}
      </div>
    </main>
  );
}
