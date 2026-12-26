"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { FormField } from "@/components/auth/form-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { TeacherFormSchema } from "@/lib/admin/teacher-schema";
import { saveTeacher } from "@/lib/admin/teachers-client";
import { fieldErrors } from "@/lib/auth/schemas";
import { LEVELS, SUBJECTS } from "@/lib/courses/types";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { TextareaField } from "./course-form";

/** What the form edits: text fields as typed, the two lists as picked. */
export type TeacherFormState = {
  name: string;
  headline: string;
  subjects: string[];
  levels: string[];
  bio: string;
  education: string;
  photoUrl: string;
  sortOrder: string;
  isPublished: boolean;
};

type Field = Exclude<keyof TeacherFormState, "isPublished">;
type TextField = Exclude<Field, "subjects" | "levels">;

const ORDER: Field[] = [
  "name",
  "headline",
  "subjects",
  "levels",
  "bio",
  "education",
  "photoUrl",
  "sortOrder",
];

export const EMPTY_TEACHER_FORM: TeacherFormState = {
  name: "",
  headline: "",
  subjects: [],
  levels: [],
  bio: "",
  education: "",
  photoUrl: "",
  sortOrder: "0",
  isPublished: false,
};

/** Add or edit a teacher profile shown on /pengajar. */
export function TeacherForm({
  teacherId,
  initial = EMPTY_TEACHER_FORM,
}: {
  teacherId?: string;
  initial?: TeacherFormState;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const clear = (field: Field) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (formError) setFormError(null);
  };
  const onText =
    (field: TextField) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      clear(field);
    };
  const toggle = (field: "subjects" | "levels", option: string, checked: boolean) => {
    setValues((current) => ({
      ...current,
      [field]: checked
        ? [...current[field], option]
        : current[field].filter((item) => item !== option),
    }));
    clear(field);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const focus = (field: Field) =>
      form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();

    const parsed = TeacherFormSchema.safeParse({
      ...values,
      // Keep the lists in the page's own order, whatever order they were ticked in.
      subjects: SUBJECTS.filter((s) => values.subjects.includes(s)),
      levels: LEVELS.filter((l) => values.levels.includes(l)),
      sortOrder: values.sortOrder.trim() === "" ? undefined : values.sortOrder,
    });
    if (!parsed.success) {
      const found = fieldErrors<Field>(parsed.error);
      setErrors(found);
      const first = ORDER.find((field) => found[field]);
      if (first) focus(first);
      return;
    }
    startTransition(async () => {
      const result = await saveTeacher(parsed.data, teacherId);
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
      router.push(routes.adminTeachers);
      router.refresh();
    });
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-semibold">Profil</legend>
        <FormField
          label="Nama lengkap"
          name="name"
          value={values.name}
          onChange={onText("name")}
          error={errors.name}
          autoComplete="off"
        />
        <FormField
          label="Keterangan singkat"
          name="headline"
          value={values.headline}
          onChange={onText("headline")}
          error={errors.headline}
          hint="Satu baris di bawah nama, misalnya: Guru Matematika SMP dan SMA."
        />
        <CheckboxGroup
          legend="Mata pelajaran yang diajar"
          name="subjects"
          options={SUBJECTS}
          selected={values.subjects}
          onToggle={(option, checked) => toggle("subjects", option, checked)}
          error={errors.subjects}
        />
        <CheckboxGroup
          legend="Jenjang"
          name="levels"
          options={LEVELS}
          selected={values.levels}
          onToggle={(option, checked) => toggle("levels", option, checked)}
          error={errors.levels}
        />
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 font-semibold">Isi halaman pengajar</legend>
        <TextareaField
          label="Perkenalan"
          name="bio"
          rows={5}
          value={values.bio}
          onChange={onText("bio")}
          error={errors.bio}
          hint="Cara mengajar, pengalaman, dan untuk siswa seperti apa. Tulis yang sudah disetujui pengajarnya."
        />
        <FormField
          label="Pendidikan atau sertifikat (opsional)"
          name="education"
          value={values.education}
          onChange={onText("education")}
          error={errors.education}
          hint="Misalnya: S1 Pendidikan Matematika."
        />
        <FormField
          label="Tautan foto (opsional)"
          name="photoUrl"
          type="url"
          inputMode="url"
          value={values.photoUrl}
          onChange={onText("photoUrl")}
          error={errors.photoUrl}
          hint="Tautan https:// ke foto persegi, dengan izin pengajarnya. Kosongkan untuk memakai inisial nama."
          autoCapitalize="none"
          spellCheck={false}
        />
        <FormField
          label="Urutan tampil"
          name="sortOrder"
          inputMode="numeric"
          value={values.sortOrder}
          onChange={onText("sortOrder")}
          error={errors.sortOrder}
          hint="Angka lebih kecil tampil lebih dulu. 0 untuk urutan biasa."
          className="sm:max-w-40"
        />
      </fieldset>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-foreground/15 p-4 has-focus-visible:ring-2 has-focus-visible:ring-ring bg-card">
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
          <span className="text-sm font-medium">Tampilkan di halaman Pengajar</span>
          <span className="text-xs text-muted-foreground">
            Kalau tidak dicentang, profil tersimpan tapi tidak terlihat pengunjung.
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
          href={routes.adminTeachers}
          className={buttonVariants({ variant: "outline", className: "h-11 sm:h-9" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={pending} className="h-11 sm:h-9 sm:px-5">
          {pending && <Loader2 aria-hidden className="animate-spin" />}
          {pending ? "Menyimpan…" : teacherId ? "Simpan perubahan" : "Tambah pengajar"}
        </Button>
      </div>
    </form>
  );
}

function CheckboxGroup({
  legend,
  name,
  options,
  selected,
  onToggle,
  error,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  selected: string[];
  onToggle: (option: string, checked: boolean) => void;
  error?: string;
}) {
  const errorId = useId();
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <label
              key={option}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50 sm:min-h-9",
                checked ? "border-primary bg-primary/10 text-primary" : "border-foreground/12 hover:border-foreground/30",
                error && !checked && "border-destructive/50",
              )}
            >
              <input
                type="checkbox"
                name={name}
                value={option}
                checked={checked}
                onChange={(event) => onToggle(option, event.target.checked)}
                className="size-4 accent-primary"
              />
              {option}
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
