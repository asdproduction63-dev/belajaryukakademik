"use client";

import { Check, Loader2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { submitQuiz } from "@/lib/quiz/client";
import type { PublicQuiz, QuizAnswers, QuizResult } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";

/**
 * Answer, send, read the result, try again. Grading happens on the server: the
 * right answers are not in the page until the attempt is stored. `after` fills
 * the next step under the score, which differs between classroom and sample.
 */
export function QuizRunner<T extends { result: QuizResult }>({
  quiz,
  endpoint,
  after,
  onGraded,
  stickyBar = false,
}: {
  quiz: PublicQuiz;
  endpoint: string;
  after: (data: T, retry: () => void) => React.ReactNode;
  onGraded?: () => void;
  /** Keep the send button on screen; off where another bar already sits there. */
  stickyBar?: boolean;
}) {
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [data, setData] = useState<T | null>(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const [retries, setRetries] = useState(0);
  const baseId = useId();

  const missing = quiz.questions.flatMap((q, i) => (answers[q.id] ? [] : [i]));

  const focusQuestion = (index: number) =>
    form.current?.querySelectorAll("fieldset")[index]?.querySelector("input")?.focus();

  useEffect(() => {
    if (retries === 0) return;
    form.current?.scrollIntoView();
    form.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [retries]);

  // Next.js keeps a page it leaves, hidden, and shows it again later. Coming back
  // to a graded quiz starts a new attempt; answers not sent yet are kept.
  useEffect(() => {
    if (!data) return;
    return () => {
      setAnswers({});
      setChecked(false);
      setData(null);
    };
  }, [data]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (pending) return;
    if (missing.length > 0) {
      setChecked(true);
      setError(null);
      focusQuestion(missing[0]);
      return;
    }
    setError(null);
    startTransition(async () => {
      const response = await submitQuiz<T>(endpoint, answers);
      if (!response.ok) return setError(response.error);
      setData(response.data);
      onGraded?.();
    });
  };

  const retry = () => {
    setRetries((count) => count + 1);
    setAnswers({});
    setChecked(false);
    setError(null);
    setData(null);
  };

  if (data) {
    return (
      <QuizReview quiz={quiz} answers={answers} result={data.result}>
        {after(data, retry)}
      </QuizReview>
    );
  }

  const alert =
    error ??
    (checked && missing.length > 0
      ? `Masih ada ${missing.length} soal kosong. Jawab dulu nomor ${missing.map((i) => i + 1).join(", ")}.`
      : null);

  return (
    <form ref={form} onSubmit={submit} noValidate className="scroll-mt-20">
      <nav aria-label="Lompat ke soal" className="flex flex-wrap gap-1.5">
        {quiz.questions.map((question, index) => {
          const answered = Boolean(answers[question.id]);
          return (
            <a
              key={question.id}
              href={`#${baseId}-${index}`}
              aria-label={`Soal ${index + 1}, ${answered ? "sudah" : "belum"} dijawab`}
              className={cn(
                "flex size-11 items-center justify-center rounded-xl border-2 font-bold tabular-nums transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                answered
                  ? "border-primary bg-primary text-primary-foreground"
                  : checked
                    ? "border-destructive bg-paper text-destructive"
                    : "border-foreground/25 bg-paper hover:border-foreground",
              )}
            >
              {index + 1}
            </a>
          );
        })}
      </nav>

      <div className="mt-5">
        {quiz.questions.map((question, index) => {
          const showMissing = checked && !answers[question.id];
          return (
            <fieldset
              key={question.id}
              id={`${baseId}-${index}`}
              disabled={pending}
              aria-describedby={showMissing ? `${baseId}-${index}-error` : undefined}
              className="min-w-0 scroll-mt-20 border-t-2 border-foreground/10 py-6"
            >
              {/* Floated so the legend sits below the rule instead of on it. */}
              <legend className="float-left mb-3.5 w-full">
                <QuestionPrompt number={index + 1}>{question.prompt}</QuestionPrompt>
              </legend>
              {showMissing && (
                <p id={`${baseId}-${index}-error`} className="clear-both mb-2.5 text-sm font-semibold text-destructive">
                  Soal ini belum dijawab.
                </p>
              )}
              <div className="clear-both grid gap-2.5">
                {question.options.map((option) => (
                  <label
                    key={option.id}
                    className="flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border-2 border-foreground/15 bg-paper px-3.5 py-2.5 transition-colors hover:border-foreground/50 active:bg-muted has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                  >
                    <input
                      type="radio"
                      name={`${baseId}-${question.id}`}
                      value={option.id}
                      checked={answers[question.id] === option.id}
                      onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}
                      className="size-5 shrink-0 accent-primary outline-none"
                    />
                    <OptionText label={option.label}>{option.text}</OptionText>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div
        className={cn(
          "flex flex-col gap-2.5",
          stickyBar &&
            "sticky bottom-0 z-10 -mx-4 border-t-2 border-foreground bg-paper px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        )}
      >
        {alert && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
            {alert}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm font-semibold tabular-nums">
            {quiz.questions.length - missing.length} dari {quiz.questions.length} dijawab
          </p>
          <Button type="submit" disabled={pending} className="h-11 text-base">
            {pending && <Loader2 aria-hidden className="animate-spin" />}
            {pending ? "Menilai…" : error ? "Kirim lagi" : "Kirim Jawaban"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function QuestionPrompt({ number, children }: { number: number; children: React.ReactNode }) {
  return (
    <span className="flex gap-3 font-display text-lg leading-snug font-semibold">
      <span className="min-w-6 text-primary">{number}.</span>
      <span className="min-w-0 wrap-anywhere whitespace-pre-line">{children}</span>
    </span>
  );
}

function OptionText({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <span className="w-4 shrink-0 font-display font-semibold">{label}</span>
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
    </>
  );
}

/** The score, circled by hand like on a marked test paper, then every question with its key. */
function QuizReview({
  quiz,
  answers,
  result,
  children,
}: {
  quiz: PublicQuiz;
  answers: QuizAnswers;
  result: QuizResult;
  children: React.ReactNode;
}) {
  const top = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    top.current?.scrollIntoView();
    heading.current?.focus({ preventScroll: true });
  }, []);
  const review = new Map(result.review.map((item) => [item.questionId, item]));

  return (
    <>
      <section
        ref={top}
        aria-labelledby="quiz-result"
        className="grid scroll-mt-20 items-center gap-4 pt-3 pb-7 sm:grid-cols-[172px_1fr] sm:gap-7"
      >
        <p
          className={cn(
            "relative flex h-34 w-43 items-center justify-center font-display text-6xl font-bold tabular-nums",
            result.passed ? "text-success" : "text-destructive",
          )}
        >
          <span className="sr-only">Nilai </span>
          {result.score}
          <svg aria-hidden viewBox="0 0 172 136" className="absolute inset-0 size-full" fill="none">
            <path
              className="quiz-score-ring"
              pathLength={1}
              d="M120 14C70 2 12 22 9 68c-3 42 44 60 86 57 44-3 72-28 68-64C159 28 118 8 66 20"
              stroke="currentColor"
              strokeWidth={5}
              strokeLinecap="round"
            />
          </svg>
        </p>
        <div className="flex min-w-0 flex-col gap-3">
          <h2 id="quiz-result" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
            {result.passed ? "Lulus! Kerjamu rapi." : "Belum lulus, coba sekali lagi."}
          </h2>
          <p>
            {result.correctCount} dari {result.totalCount} jawaban benar. Batas lulus {result.passScore}.
          </p>
          {children}
        </div>
      </section>

      <h2 className="mb-3.5 text-xl font-semibold">Pembahasan</h2>
      <ol>
        {quiz.questions.map((question, index) => {
          const key = review.get(question.id);
          return (
            <li key={question.id} className="border-t-2 border-foreground/10 py-6">
              <h3 className="mb-3.5">
                <QuestionPrompt number={index + 1}>{question.prompt}</QuestionPrompt>
              </h3>
              <ul className="grid gap-2.5">
                {question.options.map((option) => {
                  const right = option.id === key?.correctOptionId;
                  const chosen = option.id === answers[question.id];
                  return (
                    <li
                      key={option.id}
                      className={cn(
                        "flex min-h-13 flex-wrap items-center gap-3 rounded-lg border-2 px-3.5 py-2.5",
                        right
                          ? "border-success bg-[#e6f3e4]"
                          : chosen
                            ? "border-destructive bg-[#fbe9e4]"
                            : "border-foreground/15 bg-paper",
                      )}
                    >
                      <OptionText label={option.label}>{option.text}</OptionText>
                      {right ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold">
                          <Check aria-hidden className="size-4 text-success" />
                          {chosen ? "Jawabanmu benar" : "Jawaban benar"}
                        </span>
                      ) : (
                        chosen && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-destructive">
                            <X aria-hidden className="size-4" />
                            Jawabanmu
                          </span>
                        )
                      )}
                    </li>
                  );
                })}
              </ul>
              {key?.explanation && (
                <p className="mt-3 max-w-prose wrap-anywhere whitespace-pre-line">
                  <strong>Kenapa?</strong> {key.explanation}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
