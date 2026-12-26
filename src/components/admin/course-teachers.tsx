"use client";

import { Loader2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useId, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

type Teacher = { userId: string; name: string; email: string };

const OFFLINE = "Tidak bisa terhubung. Periksa internetmu lalu coba lagi.";

/** Which guru accounts run the live sessions of this course. */
export function CourseTeachers({
  courseId,
  initial,
  gurus,
}: {
  courseId: string;
  initial: Teacher[];
  /** Every guru account; the ones not chosen yet are offered. */
  gurus: Teacher[];
}) {
  const selectId = useId();
  const [teachers, setTeachers] = useState(initial);
  const [picked, setPicked] = useState("");
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const available = gurus.filter((guru) => !teachers.some((t) => t.userId === guru.userId));
  const base = `/api/admin/courses/${courseId}/teachers`;

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!picked) {
      setMessage({ text: "Pilih gurunya dulu.", error: true });
      return;
    }
    setMessage(null);
    startTransition(async () => {
      try {
        const response = await fetch(base, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ userId: picked }),
        });
        const json = (await response.json().catch(() => ({}))) as {
          teacher?: Teacher;
          error?: string;
        };
        const { teacher } = json;
        if (!response.ok || !teacher) {
          setMessage({ text: json.error ?? "Gagal menyimpan. Coba lagi sebentar lagi.", error: true });
          return;
        }
        setTeachers((current) => [...current.filter((t) => t.userId !== teacher.userId), teacher]);
        setPicked("");
        setMessage({ text: `${teacher.name} sekarang bisa mengajar kelas ini.` });
      } catch {
        setMessage({ text: OFFLINE, error: true });
      }
    });
  };

  const remove = (teacher: Teacher) =>
    startTransition(async () => {
      try {
        const response = await fetch(`${base}/${encodeURIComponent(teacher.userId)}`, { method: "DELETE" });
        if (!response.ok) {
          setMessage({ text: "Gagal mencabut akses. Muat ulang halaman lalu coba lagi.", error: true });
          return;
        }
        setTeachers((current) => current.filter((t) => t.userId !== teacher.userId));
        setConfirming(null);
        setMessage({ text: `Akses ${teacher.name} dicabut.` });
      } catch {
        setMessage({ text: OFFLINE, error: true });
      }
    });

  return (
    <section aria-labelledby="course-teachers-heading" className="mt-4 flex flex-col gap-3 border-t-2 border-foreground/10 pt-6">
      <div>
        <h2 id="course-teachers-heading" className="text-xl font-bold">Guru kelas ini</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Guru di sini bisa memimpin sesi live kelas ini dari Panel guru. Panel admin, transaksi, dan kelas lain tetap tertutup.
        </p>
      </div>

      {teachers.length > 0 && (
        <ul className="divide-y rounded-2xl border-2 border-foreground/15 bg-card">
          {teachers.map((teacher) => (
            <li key={teacher.userId} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{teacher.name}</p>
                <p className="text-xs break-all text-muted-foreground">{teacher.email}</p>
              </div>
              {confirming === teacher.userId ? (
                <div role="group" aria-label={`Cabut akses ${teacher.name}?`} className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => setConfirming(null)}>
                    Batal
                  </Button>
                  <Button type="button" variant="destructive" size="sm" disabled={pending} onClick={() => remove(teacher)}>
                    {pending && <Loader2 aria-hidden className="animate-spin" />}
                    Ya, cabut
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Cabut akses: ${teacher.name}`}
                  onClick={() => setConfirming(teacher.userId)}
                >
                  Cabut akses
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {available.length > 0 ? (
        <form onSubmit={add} className="flex flex-col gap-1.5 sm:max-w-lg">
          <label htmlFor={selectId} className="text-sm font-medium">Tambah guru</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              id={selectId}
              value={picked}
              onChange={(event) => {
                setPicked(event.target.value);
                setMessage(null);
              }}
              className="h-11 w-full min-w-0 rounded-lg border-2 border-input bg-paper px-3 text-base outline-none transition-colors hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:h-10 md:text-sm"
            >
              <option value="">Pilih guru</option>
              {available.map((guru) => (
                <option key={guru.userId} value={guru.userId}>
                  {guru.name} ({guru.email})
                </option>
              ))}
            </select>
            <Button type="submit" variant="outline" disabled={pending}>
              {pending ? <Loader2 aria-hidden className="animate-spin" /> : <UserPlus aria-hidden />}
              Beri akses
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          {gurus.length === 0 ? "Belum ada akun guru. " : "Semua akun guru sudah ditambahkan. "}
          <Link href={routes.adminUserNew} className="text-primary underline-offset-4 hover:underline">
            Buat akun guru
          </Link>
        </p>
      )}
      <p aria-live="polite" className={cn("text-sm", message?.error ? "text-destructive" : "text-muted-foreground")}>
        {message?.text}
      </p>
    </section>
  );
}
