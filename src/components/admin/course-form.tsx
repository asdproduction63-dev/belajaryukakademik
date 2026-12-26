"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { FormField } from "@/components/auth/form-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { CourseFormSchema, slugify, syllabusFromLines } from "@/lib/admin/course-schema";
import { saveCourse } from "@/lib/admin/courses-client";
import { fieldErrors } from "@/lib/auth/schemas";
import { LEVELS, SUBJECTS } from "@/lib/courses/types";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** What the form edits; every value is text except the catalog switch. */
export type CourseFormState = {
  title: string;
  slug: string;
  level: string;
  subject: string;
  price: string;
  description: string;
  /** One topic per line. */
  syllabus: string;
  thumbnailUrl: string;
  isPublished: boolean;
};

type Field = Exclude<keyof CourseFormState, "isPublished">;

const ORDER: Field[] = [
  "title",
  "slug",
  "level",
  "subject",
  "price",
  "description",
  "syllabus",
  "thumbnailUrl",
];

export const EMPTY_COURSE_FORM: CourseFormState = {
  title: "",
  slug: "",
  level: "",
  subject: "",
  price: "",
  description: "",
  syllabus: "",
  thumbnailUrl: "",
  isPublished: false,
};

const control =
  "w-full min-w-0 rounded-lg border border-input bg-transparent px-3 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm";

/**
 * Add or edit a course (PRD feature 14). The slug follows the title until it is
 * edited by hand; a new course starts hidden from the catalog.
 */
export function CourseForm({
  courseId,
  initial = EMPTY_COURSE_FORM,
}: {
  /** Set when editing an existing course. */
  courseId?: string;
  initial?: CourseFormState;
}) {
  const router = useRouter();
  const editing = Boolean(courseId);
  const [values, setValues] = useState(initial);
  const [slugEdited, setSlugEdited] = useState(editing);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const set = (field: Field, value: string) => {
    setValues((current) => {
      const next = { ...current, [field]: value };
      if (field === "title" && !slugEdited) next.slug = slugify(value);
      return next;
    });
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (formError) setFormError(null);
  };
  const onText =
    (field: Field) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      if (field === "slug") setSlugEdited(true);
      set(field, event.target.value);
    };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const focus = (field: Field) =>
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();

    const parsed = CourseFormSchema.safeParse({
      ...values,
      price: values.price.trim() === "" ? undefined : values.price.replace(/\./g, ""),
      syllabus: syllabusFromLines(values.syllabus),
    });
    if (!parsed.success) {
      const found = fieldErrors<Field>(parsed.error);
      setErrors(found);
      const first = ORDER.find((field) => found[field]);
      if (first) focus(first);
      return;
    }
    startTransition(async () => {
      const result = await saveCourse(parsed.data, courseId);
      if (!result.ok) {
        const field = ORDER.find((name) => name === result.field);
        if (field) {
          setErrors({ [field]: result.error });
          focus(field);
        } else {
          setFormError(result.error);
        }
        return;
      }
      router.push(routes.adminCourses);
      router.refresh();
    });
  };

  const price = Number(values.price.replace(/\./g, ""));

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-semibold">Info kelas</legend>
        <FormField
          label="Judul kelas"
          name="title"
          value={values.title}
          onChange={onText("title")}
          error={errors.title}
          placeholder="Fisika SMA Kelas 10: Gerak dan Hukum Newton"
        />
        <FormField
          label="Slug (alamat halaman)"
          name="slug"
          value={values.slug}
          onChange={onText("slug")}
          error={errors.slug}
          hint={
            values.slug
              ? `Alamatnya: /kelas/${values.slug}`
              : "Terisi otomatis dari judul."
          }
          autoCapitalize="none"
          spellCheck={false}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Jenjang"
            name="level"
            value={values.level}
            onChange={onText("level")}
            error={errors.level}
            options={LEVELS}
          />
          <SelectField
            label="Mata pelajaran"
            name="subject"
            value={values.subject}
            onChange={onText("subject")}
            error={errors.subject}
            options={SUBJECTS}
          />
        </div>
        <FormField
          label="Harga (Rupiah)"
          name="price"
          inputMode="numeric"
          value={values.price}
          onChange={onText("price")}
          error={errors.price}
          hint={
            values.price && Number.isFinite(price)
              ? `Tampil di katalog: ${formatRupiah(price)}. Isi 0 untuk kelas gratis.`
              : "Angka saja, misalnya 149000. Isi 0 untuk kelas gratis."
          }
          placeholder="149000"
        />
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-semibold">Isi halaman detail</legend>
        <TextareaField
          label="Deskripsi"
          name="description"
          rows={5}
          value={values.description}
          onChange={onText("description")}
          error={errors.description}
          hint="Untuk siapa kelas ini dan apa hasilnya setelah selesai."
        />
        <TextareaField
          label="Silabus singkat"
          name="syllabus"
          rows={5}
          value={values.syllabus}
          onChange={onText("syllabus")}
          error={errors.syllabus}
          hint="Satu topik per baris."
        />
        <FormField
          label="Tautan gambar sampul (opsional)"
          name="thumbnailUrl"
          type="url"
          inputMode="url"
          value={values.thumbnailUrl}
          onChange={onText("thumbnailUrl")}
          error={errors.thumbnailUrl}
          hint="Tautan https:// ke gambar 16:9. Kosongkan untuk sampul bawaan."
          autoCapitalize="none"
          spellCheck={false}
        />
      </fieldset>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl p-4 border-2 border-foreground/15 has-focus-visible:ring-2 has-focus-visible:ring-ring bg-card">
        <input
          type="checkbox"
          name="isPublished"
          checked={values.isPublished}
          onChange={(event) =>
            setValues((current) => ({ ...current, isPublished: event.target.checked }))
          }
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">Tampilkan di katalog</span>
          <span className="text-xs text-muted-foreground">
            Kalau tidak dicentang, kelas tersimpan tapi tersembunyi dari siswa.
            Pembeli lama tetap bisa membukanya.
          </span>
        </span>
      </label>

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href={routes.adminCourses}
          className={buttonVariants({ variant: "outline", className: "h-11 sm:h-9" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={pending} className="h-11 sm:h-9 sm:px-5">
          {pending && <Loader2 aria-hidden className="animate-spin" />}
          {pending ? "Menyimpan…" : editing ? "Simpan perubahan" : "Tambah kelas"}
        </Button>
      </div>
    </form>
  );
}

function FieldShell({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  return [hint && !error && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

function SelectField({
  label,
  error,
  options,
  ...props
}: Omit<React.ComponentProps<"select">, "id"> & {
  label: string;
  error?: string;
  options: readonly string[];
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, undefined, error)}
        className={cn(control, "h-11")}
        {...props}
      >
        <option value="" disabled>
          Pilih…
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function TextareaField({
  label,
  hint,
  error,
  ...props
}: Omit<React.ComponentProps<"textarea">, "id"> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "py-2 leading-relaxed")}
        {...props}
      />
    </FieldShell>
  );
}
