import { z } from "zod";

import { MAX_QUESTIONS, MIN_QUESTIONS, OPTION_LABELS } from "@/lib/quiz/types";

/** One question in the admin editor: four options, one of them the key. */
export const QuizQuestionSchema = z.object({
  /** Set for a question that is already stored; new ones get an id on save. */
  id: z.uuid().optional(),
  prompt: z
    .string()
    .trim()
    .min(1, "Tulis pertanyaannya dulu.")
    .max(1000, "Pertanyaan maksimal 1.000 karakter."),
  options: z
    .array(z.string().trim().min(1, "Isi keempat pilihan jawaban.").max(300, "Pilihan jawaban maksimal 300 karakter."))
    .length(OPTION_LABELS.length, "Isi keempat pilihan jawaban.")
    .refine((options) => new Set(options).size === options.length, {
      message: "Ada pilihan yang isinya sama. Bedakan supaya jawabannya tidak rancu.",
    }),
  /** Index of the right option in `options`. */
  answer: z
    .number({ error: "Tandai satu jawaban yang benar." })
    .int()
    .min(0)
    .max(OPTION_LABELS.length - 1),
  explanation: z.string().trim().max(1000, "Penjelasan maksimal 1.000 karakter.").default(""),
});

export type QuizQuestionValues = z.output<typeof QuizQuestionSchema>;

/**
 * The whole quiz of one lesson, checked in the browser and again by the server.
 * A hidden quiz may be saved half finished; only a published one needs the full set.
 */
export const QuizFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul kuis minimal 3 karakter.")
      .max(120, "Judul kuis maksimal 120 karakter."),
    passScore: z
      .number({ error: "Isi angka bulat dari 0 sampai 100." })
      .int("Isi angka bulat dari 0 sampai 100.")
      .min(0, "Isi angka bulat dari 0 sampai 100.")
      .max(100, "Isi angka bulat dari 0 sampai 100."),
    isPublished: z.boolean(),
    isFreeSample: z.boolean(),
    questions: z.array(QuizQuestionSchema).max(MAX_QUESTIONS, `Maksimal ${MAX_QUESTIONS} soal per kuis.`),
  })
  .superRefine((quiz, ctx) => {
    const missing = MIN_QUESTIONS - quiz.questions.length;
    if (quiz.isPublished && missing > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["questions"],
        message: `Kuis baru punya ${quiz.questions.length} soal. Tambah ${missing} soal lagi, atau matikan "Terbitkan kuis" untuk menyimpannya dulu.`,
      });
    }
  });

export type QuizFormValues = z.output<typeof QuizFormSchema>;

/** The stored quiz as the editor works with it. */
export type AdminQuiz = Omit<QuizFormValues, "questions"> & {
  questions: (QuizQuestionValues & { id: string })[];
};
