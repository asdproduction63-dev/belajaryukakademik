import { z } from "zod";

import { isWibInput, meetingPlatform } from "@/lib/meetings";

/** PRD: one or two lessons per course may be watched free before buying. */
export const MAX_PREVIEW_LESSONS = 2;

/**
 * One lesson in the admin editor, checked in the browser and again by the
 * server. A lesson needs a live schedule, a recording, a text material, or any
 * mix: a meeting is usually scheduled first and gets its recording afterwards.
 */
export const LessonFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul minimal 3 karakter.")
      .max(120, "Judul maksimal 120 karakter."),
    videoUrl: z
      .union([z.literal(""), z.url({ protocol: /^https$/, error: "Pakai tautan https://." })])
      .default(""),
    content: z.string().trim().max(20_000, "Materi teks maksimal 20.000 karakter.").default(""),
    meetingUrl: z
      .string()
      .trim()
      .refine((url) => url === "" || meetingPlatform(url) !== null, "Pilih Ruang BelajarYuk, atau pakai tautan https:// dari Zoom (zoom.us) atau Google Meet (meet.google.com).")
      .default(""),
    /** Jakarta time from a datetime-local input, or "". */
    startsAt: z
      .string()
      .refine((value) => value === "" || isWibInput(value), "Isi tanggal dan jam yang valid.")
      .default(""),
    isPreview: z.boolean(),
  })
  .refine((lesson) => lesson.meetingUrl === "" || lesson.startsAt !== "", {
    path: ["startsAt"],
    message: "Isi jadwal mulai pertemuan live ini.",
  })
  .refine((lesson) => lesson.startsAt === "" || lesson.meetingUrl !== "", {
    path: ["meetingUrl"],
    message: "Pilih Ruang BelajarYuk, atau isi tautan Zoom atau Google Meet untuk jadwal ini.",
  })
  .refine(
    (lesson) => lesson.meetingUrl !== "" || lesson.videoUrl !== "" || lesson.content !== "",
    { path: ["content"], message: "Isi jadwal live, tautan rekaman, materi teks, atau gabungannya." },
  );

export type LessonFormValues = z.output<typeof LessonFormSchema>;
