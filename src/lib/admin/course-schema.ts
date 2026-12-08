import { z } from "zod";

import { LEVELS, SUBJECTS } from "@/lib/courses/types";
import { formatRupiah } from "@/lib/format";

const MAX_PRICE = 10_000_000;

/** Slug from a title: lowercase words joined by "-", as used in course URLs. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/**
 * The admin course form (add and edit), checked in the browser and again by the
 * server. Syllabus topics are one per line in the form and joined with ";" on save.
 */
export const CourseFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Judul minimal 5 karakter.")
    .max(120, "Judul maksimal 120 karakter."),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Hanya huruf kecil, angka, dan tanda minus, misalnya fisika-kelas-10.",
    )
    .max(120, "Slug maksimal 120 karakter."),
  level: z.enum(LEVELS, "Pilih jenjang."),
  subject: z.enum(SUBJECTS, "Pilih mata pelajaran."),
  price: z.coerce
    .number("Isi harga dalam Rupiah.")
    .int("Harga tanpa koma atau sen.")
    .min(0, "Harga tidak boleh negatif.")
    .max(MAX_PRICE, `Harga maksimal ${formatRupiah(MAX_PRICE)}.`),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter.")
    .max(2000, "Deskripsi maksimal 2.000 karakter."),
  syllabus: z
    .string()
    .trim()
    .min(1, "Tulis minimal satu topik silabus.")
    .max(2000, "Silabus maksimal 2.000 karakter."),
  thumbnailUrl: z
    .union([z.literal(""), z.url({ protocol: /^https$/, error: "Pakai tautan https://." })])
    .default(""),
  isPublished: z.boolean(),
});

export type CourseFormInput = z.input<typeof CourseFormSchema>;
export type CourseFormValues = z.output<typeof CourseFormSchema>;

/**
 * PATCH /api/admin/courses/:id: any of the form's fields, at least one. No
 * defaults, so a field left out is never overwritten (e.g. the thumbnail when
 * only isPublished is sent). Unknown fields are refused.
 */
export const CoursePatchSchema = z
  .object({
    ...CourseFormSchema.shape,
    thumbnailUrl: CourseFormSchema.shape.thumbnailUrl.unwrap(),
  })
  .partial()
  .strict()
  .refine((patch) => Object.keys(patch).length > 0, "Tidak ada yang diubah.");

/** Form textarea (one topic per line) to the stored syllabus ("a; b; c"). */
export function syllabusFromLines(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("; ");
}
