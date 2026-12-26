import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ClassroomLockedScreen } from "@/components/learning/classroom-locked";
import { ClassroomQuiz } from "@/components/quiz/classroom-quiz";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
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
  const view = user ? await getOwnedQuiz(user.id, slug, orderIndex) : null;
  if (!user || !view || (!view.ok && view.reason === "not_owned")) {
    return (
      <ClassroomLockedScreen slug={slug} signedIn={user !== null} returnTo={`/belajar/${slug}/${order}/kuis`} />
    );
  }
  if (!view.ok && view.reason === "lesson_not_found") notFound();

  return (
    <main className={cn("mx-auto w-full max-w-3xl flex-1 px-4", !view.ok && "pb-16")}>
      <Link
        href={routes.learnLesson(slug, orderIndex)}
        className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Kembali ke pertemuan
      </Link>
      {view.ok ? (
        <>
          <header className="mt-2 mb-5 flex flex-col gap-2">
            <h1 className="text-3xl leading-tight font-bold text-balance sm:text-4xl">{view.quiz.title}</h1>
            <p>
              {view.quiz.questions.length} soal. Lulus dengan nilai minimal {view.quiz.passScore}. Tidak ada batas
              waktu.
            </p>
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
          </header>
          <ClassroomQuiz quiz={view.quiz} slug={slug} order={orderIndex} />
        </>
      ) : (
        <section className="mt-2 flex flex-col items-start gap-4">
          <h1 className="text-3xl leading-tight font-bold sm:text-4xl">Kuis ini belum tersedia</h1>
          <p className="max-w-prose">
            Pengajar belum menerbitkan kuis untuk pertemuan ini. Kamu tetap bisa membuka materinya.
          </p>
          <Link href={routes.learn(slug)} className={buttonVariants({ className: "h-11 text-base" })}>
            Kembali ke ruang belajar
          </Link>
        </section>
      )}
    </main>
  );
}
