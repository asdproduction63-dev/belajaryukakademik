"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button, buttonVariants } from "@/components/ui/button";
import type { ClassroomQuizResponse } from "@/lib/quiz/client";
import type { PublicQuiz } from "@/lib/quiz/types";
import { routes } from "@/lib/routes";

import { QuizRunner } from "./quiz-runner";

const wide = "h-11 text-base max-sm:w-full";

/** The quiz of an owned lesson; passing the last one leads straight to the certificate. */
export function ClassroomQuiz({ quiz, slug, order }: { quiz: PublicQuiz; slug: string; order: number }) {
  const router = useRouter();
  const lesson = routes.learnLesson(slug, order);
  return (
    <QuizRunner<ClassroomQuizResponse>
      quiz={quiz}
      endpoint={`/api/kelas-saya/${slug}/kuis/${order}`}
      stickyBar
      // The attempt history above the quiz is rendered by the server.
      onGraded={() => router.refresh()}
      after={({ result, lessonDone, certificateCode }, retry) =>
        result.passed ? (
          <>
            {certificateCode ? (
              <p className="font-semibold text-success">Semua syarat terpenuhi, sertifikatmu sudah terbit.</p>
            ) : (
              !lessonDone && <p>Jangan lupa tandai pertemuan ini selesai.</p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <Link
                href={
                  certificateCode ? routes.certificate(certificateCode) : lessonDone ? routes.learn(slug) : lesson
                }
                className={buttonVariants({ className: wide })}
              >
                {certificateCode ? "Buka sertifikat" : lessonDone ? "Lanjut belajar" : "Kembali ke pertemuan"}
              </Link>
              <Button type="button" variant="outline" onClick={retry} className={wide}>
                Ulangi Kuis
              </Button>
            </div>
          </>
        ) : (
          <>
            <p>Baca pembahasan di bawah, lalu ulangi. Nilai percobaan ini tetap tercatat.</p>
            <div className="flex flex-wrap gap-2.5">
              <Button type="button" onClick={retry} className={wide}>
                <RotateCcw aria-hidden />
                Ulangi Kuis
              </Button>
              <Link href={lesson} className={buttonVariants({ variant: "outline", className: wide })}>
                Baca materi lagi
              </Link>
            </div>
          </>
        )
      }
    />
  );
}
