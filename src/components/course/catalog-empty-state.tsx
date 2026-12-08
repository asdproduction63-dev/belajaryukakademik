import { BookOpenCheck } from "lucide-react";

export function CatalogEmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <BookOpenCheck className="size-6" strokeWidth={1.75} />
      </span>
      <h3 className="font-semibold">Belum ada kelas yang dibuka</h3>
      <p className="max-w-sm text-sm text-muted-foreground">
        Kelas SD, SMP, dan SMA sedang disiapkan. Kunjungi lagi dalam beberapa
        hari, kelas baru akan langsung muncul di halaman ini.
      </p>
    </div>
  );
}
