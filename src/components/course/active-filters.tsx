"use client";

import { X } from "lucide-react";

import type { CatalogFilters } from "@/lib/courses/filters";

type Props = {
  filters: CatalogFilters;
  shown: number;
  total: number;
  onRemove: (key: keyof CatalogFilters) => void;
  onReset: () => void;
};

export function ActiveFilters({
  filters,
  shown,
  total,
  onRemove,
  onReset,
}: Props) {
  const active: { key: keyof CatalogFilters; label: string }[] = [];
  if (filters.query) active.push({ key: "query", label: `“${filters.query}”` });
  if (filters.level) active.push({ key: "level", label: filters.level });
  if (filters.subject) active.push({ key: "subject", label: filters.subject });

  return (
    <div className="flex min-h-8 flex-wrap items-center gap-2 text-sm">
      <p className="text-muted-foreground" aria-live="polite">
        {active.length > 0 ? `${shown} dari ${total} kelas` : `${total} kelas`}
      </p>
      {active.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => onRemove(key)}
          aria-label={`Hapus filter ${label}`}
          className="inline-flex h-11 max-w-56 items-center gap-1 rounded-full bg-secondary pr-2.5 pl-3.5 font-semibold text-secondary-foreground hover:bg-[#e2d4f5] focus-visible:ring-2 sm:h-8 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="truncate">{label}</span>
          <X className="size-3.5 shrink-0" />
        </button>
      ))}
      {active.length > 1 && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none sm:min-h-8"
        >
          Reset semua
        </button>
      )}
    </div>
  );
}
