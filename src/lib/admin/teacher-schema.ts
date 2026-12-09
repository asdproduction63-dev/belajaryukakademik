import { z } from "zod";

import { LEVELS, SUBJECTS } from "@/lib/courses/types";

/**
 * The admin teacher form (add and edit), checked in the browser and again by
 * the server. Only what the teacher agreed to show belongs here: no contact
 * details, since the page is public.
 */
export const TeacherFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  headline: z
    .string()
    .trim()
    .min(5, "Tulis minimal 5 karakter, misalnya: Guru Matematika SMP.")
    .max(100, "Maksimal 100 karakter."),
  subjects: z
    .array(z.enum(SUBJECTS))
    .min(1, "Pilih minimal satu mata pelajaran.")
    .refine((list) => new Set(list).size === list.length, "Mata pelajaran dobel."),
  levels: z
    .array(z.enum(LEVELS))
    .min(1, "Pilih minimal satu jenjang.")
    .refine((list) => new Set(list).size === list.length, "Jenjang dobel."),
  bio: z
    .string()
    .trim()
    .min(20, "Perkenalan minimal 20 karakter.")
    .max(800, "Perkenalan maksimal 800 karakter."),
  education: z.string().trim().max(200, "Maksimal 200 karakter.").default(""),
  photoUrl: z
    .union([z.literal(""), z.url({ protocol: /^https$/, error: "Pakai tautan https://." })])
    .default(""),
  sortOrder: z.coerce
    .number("Isi angka urutan.")
    .int("Urutan tanpa koma.")
    .min(0, "Urutan minimal 0.")
    .max(999, "Urutan maksimal 999."),
  isPublished: z.boolean(),
});

export type TeacherFormInput = z.input<typeof TeacherFormSchema>;
export type TeacherFormValues = z.output<typeof TeacherFormSchema>;

/** PATCH /api/admin/teachers/:id: any of the form's fields, at least one. */
export const TeacherPatchSchema = z
  .object({
    ...TeacherFormSchema.shape,
    education: TeacherFormSchema.shape.education.unwrap(),
    photoUrl: TeacherFormSchema.shape.photoUrl.unwrap(),
  })
  .partial()
  .strict()
  .refine((patch) => Object.keys(patch).length > 0, "Tidak ada yang diubah.");
