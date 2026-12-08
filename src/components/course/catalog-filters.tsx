"use client";

import type { CatalogFilters, FacetCounts } from "@/lib/courses/filters";
import { LEVELS, type Level, type Subject } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

type Props = {
  filters: CatalogFilters;
  counts: FacetCounts;
  subjects: Subject[];
  onLevelChange: (level: Level | null) => void;
  onSubjectChange: (subject: Subject | null) => void;
};

export function CatalogFilterPanel({
  filters,
  counts,
  subjects,
  onLevelChange,
  onSubjectChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3">
      <FilterRow label="Jenjang">
        <Chip
          active={filters.level === null}
          count={counts.allLevels}
          onClick={() => onLevelChange(null)}
        >
          Semua
        </Chip>
        {LEVELS.map((level) => (
          <Chip
            key={level}
            active={filters.level === level}
            count={counts.level[level]}
            onClick={() =>
              onLevelChange(filters.level === level ? null : level)
            }
          >
            {level}
          </Chip>
        ))}
      </FilterRow>
      <FilterRow label="Mapel">
        <Chip
          active={filters.subject === null}
          count={counts.allSubjects}
          onClick={() => onSubjectChange(null)}
        >
          Semua
        </Chip>
        {subjects.map((subject) => (
          <Chip
            key={subject}
            active={filters.subject === subject}
            count={counts.subject[subject]}
            onClick={() =>
              onSubjectChange(filters.subject === subject ? null : subject)
            }
          >
            {subject}
          </Chip>
        ))}
      </FilterRow>
    </div>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span className="w-14 shrink-0 font-display text-base font-semibold sm:w-16">
        {label}
      </span>
      {/* Scrolls sideways on phones instead of wrapping into a tall block. */}
      <div className="-mr-4 flex min-w-0 gap-2 overflow-x-auto pr-4 pb-1 [scrollbar-width:none] sm:mr-0 sm:flex-wrap sm:pr-0">
        {children}
      </div>
    </div>
  );
}

function Chip({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean;
  count: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const empty = count === 0 && !active;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:h-10",
        active
          ? "border-foreground bg-foreground text-paper"
          : "border-foreground/20 bg-paper text-foreground hover:border-foreground/50",
        empty && "text-muted-foreground",
      )}
    >
      {children}
      <span
        className={cn(
          "text-xs tabular-nums",
          active ? "text-paper/75" : "text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );
}
