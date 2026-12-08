import { z } from "zod";

/** PRD: one or two lessons per course may be watched free before buying. */
export const MAX_PREVIEW_LESSONS = 2;

/**
 * One lesson in the admin editor, checked in the browser and again by the
 * server. A lesson needs a video, a text material, or both.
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
    isPreview: z.boolean(),
  })
  .refine((lesson) => lesson.videoUrl !== "" || lesson.content !== "", {
    path: ["content"],
    message: "Isi tautan video, materi teks, atau keduanya.",
  });

export type LessonFormValues = z.output<typeof LessonFormSchema>;
