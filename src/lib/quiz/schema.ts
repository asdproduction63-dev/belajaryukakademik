import { z } from "zod";

import { MAX_QUESTIONS } from "./types";

/** Body of both quiz submissions: the chosen option id per question id. */
export const SubmitQuizSchema = z.object({
  answers: z
    .record(z.uuid(), z.uuid(), { error: "Jawaban tidak terbaca. Muat ulang halaman lalu coba lagi." })
    .refine((answers) => Object.keys(answers).length <= MAX_QUESTIONS, {
      message: "Jumlah jawaban melebihi jumlah soal.",
    }),
});
