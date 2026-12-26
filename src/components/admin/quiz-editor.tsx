"use client";

import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveQuiz } from "@/lib/admin/quiz-client";
import {
  QuizFormSchema,
  QuizQuestionSchema,
  type AdminQuiz,
  type QuizQuestionValues,
} from "@/lib/admin/quiz-schema";
import { MAX_QUESTIONS, MIN_QUESTIONS, OPTION_LABELS, SAMPLE_QUESTIONS } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";

const small = "h-11 sm:h-8";
const iconButton = "size-11 sm:size-8";
const textarea =
  "w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-base leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

/** `key` keeps React and focus steady while questions move; it is never sent. */
type EditorQuestion = QuizQuestionValues & { key: string };

const withKeys = (quiz: AdminQuiz): EditorQuestion[] => quiz.questions.map((q) => ({ ...q, key: q.id }));

/**
 * One quiz, saved as a whole: settings and questions are local until "Simpan
 * kuis", so a published quiz never shows half of an edit to students.
 */
export function QuizEditor({
  courseId,
  lesson,
  initial,
  otherSample,
}: {
  courseId: string;
  lesson: { id: string; title: string; orderIndex: number };
  /** Null while the lesson has no quiz yet. */
  initial: AdminQuiz | null;
  /** The lesson whose quiz is the course's free sample now, when it is another one. */
  otherSample: number | null;
}) {
  const [title, setTitle] = useState(initial?.title ?? `Kuis ${lesson.title}`.slice(0, 120));
  const [passScore, setPassScore] = useState(String(initial?.passScore ?? 70));
  const [isPublished, setPublished] = useState(initial?.isPublished ?? false);
  const [isFreeSample, setFreeSample] = useState(initial?.isFreeSample ?? false);
  const [questions, setQuestions] = useState<EditorQuestion[]>(() => (initial ? withKeys(initial) : []));
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ title?: string; passScore?: string; form?: string }>({});
  const [status, setStatus] = useState(initial ? "Belum ada perubahan" : "Kuis baru, belum disimpan");
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const touch = () => {
    setDirty(true);
    setErrors({});
    setStatus("Ada perubahan yang belum disimpan");
  };

  const move = (index: number, by: -1 | 1) => {
    setQuestions((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });
    touch();
  };

  const keep = (values: QuizQuestionValues, key?: string) => {
    if (key) setQuestions((current) => current.map((q) => (q.key === key ? { ...values, id: q.id, key } : q)));
    else setQuestions((current) => [...current, { ...values, key: crypto.randomUUID() }]);
    setEditing(null);
    touch();
  };

  const save = () => {
    if (editing) return setErrors({ form: "Selesaikan atau batalkan soal yang sedang diedit dulu." });
    const parsed = QuizFormSchema.safeParse({
      title,
      passScore: passScore.trim() === "" ? Number.NaN : Number(passScore),
      isPublished,
      isFreeSample,
      questions: questions.map(({ id, prompt, options, answer, explanation }) => ({
        id,
        prompt,
        options,
        answer,
        explanation,
      })),
    });
    if (!parsed.success) {
      const message = (field: string) => parsed.error.issues.find((issue) => issue.path[0] === field)?.message;
      const found = { title: message("title"), passScore: message("passScore"), form: message("questions") };
      setErrors(found);
      const first = found.title ? "title" : found.passScore ? "passScore" : null;
      if (first) root.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await saveQuiz(courseId, lesson.id, parsed.data);
      if (!result.ok) return setErrors({ form: result.error });
      // Stored ids come back, so the next save updates these questions instead of adding copies.
      setQuestions(withKeys(result.quiz));
      setDirty(false);
      setStatus(result.quiz.isPublished ? "Tersimpan dan terbit" : "Tersimpan, belum tampil ke siswa");
    });
  };

  const busy = pending || editing !== null;

  return (
    <div ref={root} className="flex flex-col gap-5">
      <section
        aria-labelledby="quiz-settings"
        className="flex flex-col gap-4 rounded-2xl border-2 border-foreground/15 bg-paper p-4 sm:p-5"
      >
        <h2 id="quiz-settings" className="text-lg font-semibold">
          Pengaturan
        </h2>
        <FormField
          label="Judul kuis"
          name="title"
          value={title}
          maxLength={120}
          disabled={pending}
          onChange={(event) => {
            setTitle(event.target.value);
            touch();
          }}
          error={errors.title}
        />
        <FormField
          label="Batas lulus (0 sampai 100)"
          name="passScore"
          type="number"
          inputMode="numeric"
          min={0}
          max={100}
          value={passScore}
          disabled={pending}
          onChange={(event) => {
            setPassScore(event.target.value);
            touch();
          }}
          error={errors.passScore}
          className="max-w-36"
        />
        <Check
          label="Terbitkan kuis"
          hint={`Tampil di ruang belajar siswa. Perlu ${MIN_QUESTIONS} sampai ${MAX_QUESTIONS} soal.`}
          checked={isPublished}
          disabled={pending}
          onChange={(value) => {
            setPublished(value);
            touch();
          }}
        />
        <Check
          label="Jadikan kuis contoh gratis"
          hint={`${SAMPLE_QUESTIONS} soal pertama tampil di halaman detail kelas tanpa login, setelah kuisnya terbit.${
            otherSample === null ? "" : ` Sekarang dipakai pertemuan ${otherSample}, dan akan digantikan kuis ini.`
          }`}
          checked={isFreeSample}
          disabled={pending}
          onChange={(value) => {
            setFreeSample(value);
            touch();
          }}
        />
      </section>

      <section aria-labelledby="quiz-questions" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="quiz-questions" className="text-lg font-semibold">
            Soal
          </h2>
          <p className="text-sm font-semibold tabular-nums">
            {questions.length} dari maksimal {MAX_QUESTIONS} soal
          </p>
        </div>

        {questions.length === 0 && editing !== "new" && (
          <p className="rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-10 text-center text-sm text-muted-foreground">
            Belum ada soal. Tulis minimal {MIN_QUESTIONS} soal supaya kuis bisa diterbitkan. Kuis boleh disimpan dulu
            walau belum lengkap.
          </p>
        )}

        <ol className="flex flex-col gap-2">
          {questions.map((question, index) =>
            editing === question.key ? (
              <li key={question.key}>
                <QuestionEditor
                  heading={`Ubah soal ${index + 1}`}
                  initial={question}
                  onCancel={() => setEditing(null)}
                  onKeep={(values) => keep(values, question.key)}
                />
              </li>
            ) : (
              <li
                key={question.key}
                className="flex flex-col gap-3 rounded-2xl border-2 border-foreground/15 p-3 sm:flex-row sm:items-center sm:gap-4 bg-card"
              >
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <p className="text-sm leading-snug font-medium">
                    {index + 1}. {question.prompt}
                  </p>
                  <p className="mt-1 text-sm text-success">
                    Kunci {OPTION_LABELS[question.answer]}: {question.options[question.answer]}
                  </p>
                </div>
                {confirming === question.key ? (
                  <div role="group" aria-label="Konfirmasi hapus" className="flex flex-wrap items-center gap-2">
                    <p className="text-sm">Hapus soal ini?</p>
                    <Button type="button" variant="outline" autoFocus onClick={() => setConfirming(null)} className={small}>
                      Batal
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => {
                        setQuestions((current) => current.filter((q) => q.key !== question.key));
                        setConfirming(null);
                        touch();
                      }}
                      className={small}
                    >
                      Hapus
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-1 self-end sm:self-auto">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => move(index, -1)}
                      disabled={index === 0 || busy}
                      aria-label={`Naikkan soal ${index + 1}`}
                      className={iconButton}
                    >
                      <ArrowUp aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => move(index, 1)}
                      disabled={index === questions.length - 1 || busy}
                      aria-label={`Turunkan soal ${index + 1}`}
                      className={iconButton}
                    >
                      <ArrowDown aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(question.key);
                        setConfirming(null);
                      }}
                      disabled={busy}
                      aria-label={`Ubah soal ${index + 1}`}
                      className={small}
                    >
                      <Pencil aria-hidden />
                      Ubah
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setConfirming(question.key)}
                      disabled={busy}
                      aria-label={`Hapus soal ${index + 1}`}
                      className={cn(iconButton, "text-destructive hover:text-destructive")}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                )}
              </li>
            ),
          )}
        </ol>

        {editing === "new" ? (
          <QuestionEditor
            heading={`Soal ${questions.length + 1}`}
            onCancel={() => setEditing(null)}
            onKeep={(values) => keep(values)}
          />
        ) : questions.length >= MAX_QUESTIONS ? (
          <p className="text-sm text-muted-foreground">
            Sudah {MAX_QUESTIONS} soal, jumlah maksimal untuk satu kuis.
          </p>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setEditing("new");
              setConfirming(null);
            }}
            disabled={busy}
            className="h-11 self-start max-sm:w-full sm:h-9"
          >
            <Plus aria-hidden />
            Tambah soal
          </Button>
        )}
      </section>

      <div className="sticky bottom-0 z-10 flex flex-col gap-2.5 rounded-t-2xl border-t-2 border-foreground bg-paper px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {errors.form && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
            {errors.form}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm">
            {status}
          </p>
          <Button type="button" onClick={save} disabled={pending} className="h-11">
            {pending && <Loader2 aria-hidden className="animate-spin" />}
            {pending ? "Menyimpan…" : "Simpan kuis"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Check({
  label,
  hint,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-primary"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
    </label>
  );
}

/** Write or change one question; it joins the list, and is stored with the quiz. */
function QuestionEditor({
  heading,
  initial,
  onCancel,
  onKeep,
}: {
  heading: string;
  initial?: QuizQuestionValues;
  onCancel: () => void;
  onKeep: (values: QuizQuestionValues) => void;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    const answer = data.get("answer");
    const parsed = QuizQuestionSchema.safeParse({
      prompt: text("prompt"),
      options: OPTION_LABELS.map((label) => text(`option-${label}`)),
      answer: answer === null ? undefined : Number(answer),
      explanation: text("explanation"),
    });
    if (parsed.success) return onKeep(parsed.data);
    const [issue] = parsed.error.issues;
    setError(issue.message);
    const [field, index] = issue.path;
    const name = field === "options" ? `option-${OPTION_LABELS[Number(index ?? 0)]}` : String(field);
    form.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  };

  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border-2 border-primary bg-paper p-4"
    >
      <h3 className="font-semibold">{heading}</h3>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-prompt`} className="text-sm font-medium">
          Pertanyaan
        </label>
        <textarea
          id={`${id}-prompt`}
          name="prompt"
          rows={2}
          autoFocus
          defaultValue={initial?.prompt}
          className={textarea}
        />
      </div>
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Pilihan jawaban. Tandai satu yang benar.</legend>
        {OPTION_LABELS.map((label, index) => (
          <div key={label} className="flex items-center gap-1">
            <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
              <input
                type="radio"
                name="answer"
                value={index}
                defaultChecked={initial?.answer === index}
                aria-label={`${label} adalah jawaban benar`}
                className="size-5 accent-primary"
              />
            </label>
            <label htmlFor={`${id}-${label}`} className="w-5 shrink-0 font-semibold">
              {label}
            </label>
            <Input
              id={`${id}-${label}`}
              name={`option-${label}`}
              defaultValue={initial?.options[index]}
              className="h-11 px-3"
            />
          </div>
        ))}
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-explanation`} className="text-sm font-medium">
          Penjelasan (opsional)
        </label>
        <textarea
          id={`${id}-explanation`}
          name="explanation"
          rows={2}
          defaultValue={initial?.explanation}
          aria-describedby={`${id}-hint`}
          className={textarea}
        />
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          Tampil setelah siswa mengirim jawaban.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} className="h-11 sm:h-9">
          Batal
        </Button>
        <Button type="submit" className="h-11 sm:h-9">
          Pakai soal ini
        </Button>
      </div>
    </form>
  );
}
