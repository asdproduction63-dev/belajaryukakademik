"use client";

import { ArrowDown, ArrowUp, ClipboardCheck, Loader2, Pencil, Plus, Trash2, Video } from "lucide-react";
import Link from "next/link";
import { useId, useState, useTransition } from "react";

import { FormField } from "@/components/auth/form-field";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  LessonFormSchema,
  MAX_PREVIEW_LESSONS,
  type LessonFormValues,
} from "@/lib/admin/lesson-schema";
import type { AdminQuizStatus } from "@/lib/admin/quiz-repository";
import { deleteLesson, reorderLessons, saveLesson } from "@/lib/admin/lessons-client";
import { fieldErrors } from "@/lib/auth/schemas";
import { formatSchedule, LIVE_ROOM, meetingPlatform, wibInputToDate } from "@/lib/meetings";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export type AdminLesson = {
  id: string;
  title: string;
  videoUrl: string;
  content: string;
  isPreview: boolean;
  meetingUrl: string;
  /** Jakarta time, as the datetime-local input takes it, or "". */
  startsAt: string;
};

const small = "h-11 sm:h-8";

/**
 * Lessons of one course (PRD feature 14): add, edit, delete, and reorder.
 * Moves are local until "Simpan urutan", so a reorder is one request.
 */
export function LessonManager({
  courseId,
  courseSlug,
  initial,
  quizzes,
}: {
  courseId: string;
  courseSlug: string;
  initial: AdminLesson[];
  /** Quiz state per lesson id; lessons without a quiz are absent. */
  quizzes: Record<string, AdminQuizStatus>;
}) {
  const [lessons, setLessons] = useState(initial);
  const [savedOrder, setSavedOrder] = useState(() => initial.map((l) => l.id));
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  const orderChanged = lessons.map((l) => l.id).join() !== savedOrder.join();
  const previewCount = (exceptId?: string) =>
    lessons.filter((l) => l.isPreview && l.id !== exceptId).length;

  const move = (index: number, by: -1 | 1) => {
    setLessons((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });
    setMessage(null);
  };

  const saveOrder = () =>
    startTransition(async () => {
      const ids = lessons.map((l) => l.id);
      const result = await reorderLessons(courseId, ids);
      if (!result.ok) return setMessage({ text: result.error, error: true });
      setSavedOrder(ids);
      setMessage({ text: "Urutan pertemuan disimpan." });
    });

  const undoOrder = () => {
    setLessons((current) =>
      [...current].sort((a, b) => savedOrder.indexOf(a.id) - savedOrder.indexOf(b.id)),
    );
    setMessage(null);
  };

  const remove = (lesson: AdminLesson) =>
    startTransition(async () => {
      const result = await deleteLesson(courseId, lesson.id);
      if (!result.ok) return setMessage({ text: result.error, error: true });
      setLessons((current) => current.filter((l) => l.id !== lesson.id));
      setSavedOrder((current) => current.filter((id) => id !== lesson.id));
      setConfirming(null);
      setMessage({ text: `"${lesson.title}" dihapus.` });
    });

  const save = async (values: LessonFormValues, lessonId?: string) => {
    const result = await saveLesson(courseId, values, lessonId);
    if (!result.ok) return result.error;
    const saved: AdminLesson = { id: result.id, ...values };
    if (lessonId) {
      setLessons((current) => current.map((l) => (l.id === lessonId ? saved : l)));
    } else {
      setLessons((current) => [...current, saved]);
      setSavedOrder((current) => [...current, saved.id]);
    }
    setEditing(null);
    setMessage({ text: lessonId ? "Pertemuan disimpan." : "Pertemuan ditambahkan di urutan terakhir." });
    return null;
  };

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className={cn("text-sm", message?.error ? "text-destructive" : "text-muted-foreground")}>
        {message?.text ??
          `${lessons.length} pertemuan · ${previewCount()} dari maksimal ${MAX_PREVIEW_LESSONS} jadi pratinjau gratis`}
      </p>

      {orderChanged && (
        <div className="sticky top-16 z-10 flex flex-col gap-2 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200 sm:flex-row sm:items-center sm:justify-between dark:bg-amber-950/40 dark:ring-amber-900">
          <p className="text-sm font-medium">Urutan berubah dan belum disimpan.</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={undoOrder} disabled={pending} className={cn(small, "flex-1 sm:flex-none")}>
              Batalkan
            </Button>
            <Button type="button" onClick={saveOrder} disabled={pending} className={cn(small, "flex-1 sm:flex-none")}>
              {pending && <Loader2 aria-hidden className="animate-spin" />}
              Simpan urutan
            </Button>
          </div>
        </div>
      )}

      {lessons.length === 0 && editing !== "new" && (
        <p className="rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-10 text-center text-sm text-muted-foreground">
          Kelas ini belum punya pertemuan. Tambahkan minimal satu supaya kelas bisa ditayangkan.
        </p>
      )}

      <ol className="flex flex-col gap-2">
        {lessons.map((lesson, index) =>
          editing === lesson.id ? (
            <li key={lesson.id}>
              <LessonEditor
                heading={`Ubah pertemuan ${index + 1}`}
                initial={lesson}
                previewsElsewhere={previewCount(lesson.id)}
                onCancel={() => setEditing(null)}
                onSave={(values) => save(values, lesson.id)}
              />
            </li>
          ) : (
            <li key={lesson.id} className="flex flex-col gap-3 rounded-2xl p-3 border-2 border-foreground/15 sm:flex-row sm:items-center sm:gap-4 bg-card">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold tabular-nums">
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm leading-snug font-medium">{lesson.title}</p>
                  <div className="flex flex-wrap gap-1">
                    {lesson.startsAt && (
                      <Badge variant="secondary">
                        Live {meetingPlatform(lesson.meetingUrl) ?? ""} · {formatSchedule(wibInputToDate(lesson.startsAt) ?? new Date(0))}
                      </Badge>
                    )}
                    {lesson.videoUrl && <Badge variant="secondary">Rekaman</Badge>}
                    {lesson.content && <Badge variant="secondary">Teks</Badge>}
                    {lesson.isPreview && <Badge variant="success">Pratinjau gratis</Badge>}
                    <QuizBadges quiz={quizzes[lesson.id]} />
                  </div>
                </div>
              </div>

              {confirming === lesson.id ? (
                <div role="group" aria-label="Konfirmasi hapus" className="flex flex-col gap-2 sm:items-end">
                  <p className="text-xs text-muted-foreground sm:text-right">
                    Hapus pertemuan ini? Progres siswa, kuis, dan nilai kuis di pertemuan ini ikut hilang.
                  </p>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => setConfirming(null)} disabled={pending} className={cn(small, "flex-1")}>
                      Batal
                    </Button>
                    <Button type="button" variant="destructive" onClick={() => remove(lesson)} disabled={pending} className={cn(small, "flex-1")}>
                      {pending && <Loader2 aria-hidden className="animate-spin" />}
                      Hapus
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap justify-end gap-1 self-end sm:self-auto">
                  {lesson.meetingUrl === LIVE_ROOM && (
                    <Link
                      // The room is addressed by the saved order, not by moves still pending here.
                      href={routes.liveRoom(courseSlug, savedOrder.indexOf(lesson.id) + 1)}
                      aria-label={`Buka ruang live: ${lesson.title}`}
                      className={buttonVariants({ size: "sm", className: small })}
                    >
                      <Video aria-hidden />
                      Ruang live
                    </Link>
                  )}
                  <Link
                    href={routes.adminLessonQuiz(courseId, lesson.id)}
                    aria-label={`${quizzes[lesson.id] ? "Kelola kuis" : "Tambah kuis"}: ${lesson.title}`}
                    className={buttonVariants({ variant: "outline", size: "sm", className: cn(small, "max-sm:w-full") })}
                  >
                    <ClipboardCheck aria-hidden />
                    {quizzes[lesson.id] ? "Kelola kuis" : "Tambah kuis"}
                  </Link>
                  <Button type="button" variant="ghost" size="icon" onClick={() => move(index, -1)} disabled={index === 0 || pending} aria-label={`Naikkan: ${lesson.title}`} className="size-11 sm:size-8">
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => move(index, 1)} disabled={index === lessons.length - 1 || pending} aria-label={`Turunkan: ${lesson.title}`} className="size-11 sm:size-8">
                    <ArrowDown aria-hidden />
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => { setEditing(lesson.id); setConfirming(null); }} aria-label={`Ubah: ${lesson.title}`} className={small}>
                    <Pencil aria-hidden />
                    Ubah
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setConfirming(lesson.id)} aria-label={`Hapus: ${lesson.title}`} className="size-11 text-destructive hover:text-destructive sm:size-8">
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              )}
            </li>
          ),
        )}
      </ol>

      {editing === "new" ? (
        <LessonEditor
          heading={`Pertemuan baru (ke-${lessons.length + 1})`}
          previewsElsewhere={previewCount()}
          onCancel={() => setEditing(null)}
          onSave={(values) => save(values)}
        />
      ) : (
        <Button type="button" variant="outline" onClick={() => { setEditing("new"); setConfirming(null); }} className="h-11 self-start max-sm:w-full sm:h-9">
          <Plus aria-hidden />
          Tambah pertemuan
        </Button>
      )}
    </div>
  );
}

function QuizBadges({ quiz }: { quiz?: AdminQuizStatus }) {
  if (!quiz) return null;
  return (
    <>
      <Badge variant={quiz.isPublished ? "success" : "outline"}>
        {quiz.isPublished ? "Kuis terbit" : "Kuis tersembunyi"} · {quiz.questionCount} soal · lulus {quiz.passScore}
      </Badge>
      {quiz.isFreeSample && <Badge variant="secondary">Kuis contoh gratis</Badge>}
    </>
  );
}

type EditorField = "title" | "meetingUrl" | "startsAt" | "videoUrl" | "content" | "isPreview";
type TextField = "title" | "meetingUrl" | "startsAt" | "videoUrl" | "content";

/** Add or edit one lesson; returns to the list when saved or cancelled. */
function LessonEditor({
  heading,
  initial,
  previewsElsewhere,
  onCancel,
  onSave,
}: {
  heading: string;
  initial?: AdminLesson;
  /** Free-preview lessons other than this one. */
  previewsElsewhere: number;
  onCancel: () => void;
  /** Resolves with an error message, or null when saved. */
  onSave: (values: LessonFormValues) => Promise<string | null>;
}) {
  const contentId = useId();
  const [values, setValues] = useState({
    title: initial?.title ?? "",
    videoUrl: initial?.videoUrl ?? "",
    content: initial?.content ?? "",
    isPreview: initial?.isPreview ?? false,
    meetingUrl: initial?.meetingUrl ?? "",
    startsAt: initial?.startsAt ?? "",
  });
  const inRoom = values.meetingUrl === LIVE_ROOM;
  const [errors, setErrors] = useState<Partial<Record<EditorField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onText =
    (field: TextField) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      // Live, recording and text satisfy the same rule, so any clears its error;
      // link and schedule are required together, so either clears the other.
      setErrors((current) => ({
        ...current,
        [field]: undefined,
        ...(field !== "title" && { content: undefined }),
        ...((field === "meetingUrl" || field === "startsAt") && { meetingUrl: undefined, startsAt: undefined }),
      }));
    };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = LessonFormSchema.safeParse(values);
    const found: Partial<Record<EditorField, string>> = parsed.success ? {} : fieldErrors<EditorField>(parsed.error);
    if (values.isPreview && previewsElsewhere >= MAX_PREVIEW_LESSONS) {
      found.isPreview = `Maksimal ${MAX_PREVIEW_LESSONS} pertemuan jadi pratinjau gratis. Matikan pratinjau di pertemuan lain dulu.`;
    }
    const first = (["title", "meetingUrl", "startsAt", "videoUrl", "content", "isPreview"] as const).find((f) => found[f]);
    if (first || !parsed.success) {
      setErrors(found);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    startTransition(async () => {
      setFormError(await onSave(parsed.data));
    });
  };

  return (
    <form noValidate onSubmit={submit} aria-label={heading} className="flex flex-col gap-4 rounded-2xl bg-muted/40 p-4 ring-2 ring-primary/40">
      <h2 className="font-semibold">{heading}</h2>
      <FormField label="Judul pertemuan" name="title" value={values.title} onChange={onText("title")} error={errors.title} autoFocus />
      <fieldset className="flex flex-col gap-3 rounded-2xl border-2 border-foreground/15 bg-paper p-3">
        <legend className="px-1 text-sm font-semibold">Pertemuan live</legend>
        <div role="radiogroup" aria-label="Tempat pertemuan live" className="flex flex-col gap-1 sm:flex-row sm:gap-5">
          {([
            [true, "Ruang BelajarYuk (di situs ini)"],
            [false, "Zoom atau Google Meet"],
          ] as const).map(([room, label]) => (
            <label key={label} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium sm:min-h-8">
              <input
                type="radio"
                name="livePlace"
                checked={inRoom === room}
                onChange={() => {
                  setValues((current) => ({ ...current, meetingUrl: room ? LIVE_ROOM : "" }));
                  setErrors((current) => ({ ...current, meetingUrl: undefined, startsAt: undefined, content: undefined }));
                }}
                className="size-5 shrink-0 accent-primary"
              />
              {label}
            </label>
          ))}
        </div>
        {inRoom ? (
          <p className="text-xs text-muted-foreground">
            Siswa yang sudah membeli kelas bertatap muka langsung di situs ini. Ruang dibuka 15 menit sebelum jadwal dan ditutup 2 jam setelah mulai. Sesi tidak direkam otomatis.
          </p>
        ) : (
          <FormField
            label="Tautan Zoom atau Google Meet"
            name="meetingUrl"
            type="url"
            inputMode="url"
            value={values.meetingUrl}
            onChange={onText("meetingUrl")}
            error={errors.meetingUrl}
            hint="Hanya terlihat oleh siswa yang sudah membeli kelas."
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
        <FormField
          label="Jadwal mulai (WIB)"
          name="startsAt"
          type="datetime-local"
          value={values.startsAt}
          onChange={onText("startsAt")}
          error={errors.startsAt}
        />
      </fieldset>
      <FormField
        label="Tautan rekaman (opsional)"
        name="videoUrl"
        type="url"
        inputMode="url"
        value={values.videoUrl}
        onChange={onText("videoUrl")}
        error={errors.videoUrl}
        hint="Tautan https:// rekaman pertemuan. Isi setelah pertemuan live selesai."
        autoCapitalize="none"
        spellCheck={false}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={contentId} className="text-sm font-medium">
          Materi teks (opsional)
        </label>
        <textarea
          id={contentId}
          name="content"
          rows={6}
          value={values.content}
          onChange={onText("content")}
          aria-invalid={errors.content ? true : undefined}
          aria-describedby={`${contentId}-note`}
          className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-base leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm"
        />
        <p id={`${contentId}-note`} className={cn("text-xs", errors.content ? "text-sm text-destructive" : "text-muted-foreground")}>
          {errors.content ?? "Ringkasan, rumus, atau contoh soal. Pisahkan paragraf dengan baris kosong."}
        </p>
      </div>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="isPreview"
          checked={values.isPreview}
          onChange={(event) => {
            const checked = event.target.checked;
            setValues((current) => ({ ...current, isPreview: checked }));
            setErrors((current) => ({ ...current, isPreview: undefined }));
          }}
          aria-invalid={errors.isPreview ? true : undefined}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Pratinjau gratis</span>
          <span className="text-xs text-muted-foreground">
            Bisa dibuka siapa saja sebelum membeli. Maksimal {MAX_PREVIEW_LESSONS} per kelas.
          </span>
          {errors.isPreview && <span className="text-sm text-destructive">{errors.isPreview}</span>}
        </span>
      </label>
      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending} className="h-11 sm:h-9">
          Batal
        </Button>
        <Button type="submit" disabled={pending} className="h-11 sm:h-9">
          {pending && <Loader2 aria-hidden className="animate-spin" />}
          {pending ? "Menyimpan…" : "Simpan pertemuan"}
        </Button>
      </div>
    </form>
  );
}
