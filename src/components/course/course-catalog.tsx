"use client";

import { LayoutGrid, SearchX, WalletCards } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  FILTER_PARAM,
  facetCounts,
  filterCourses,
  parseCatalogFilters,
  subjectToParam,
} from "@/lib/courses/filters";
import {
  SUBJECTS,
  type Course,
  type Level,
  type Subject,
} from "@/lib/courses/types";
import { cn } from "@/lib/utils";

import { ActiveFilters } from "./active-filters";
import { CatalogFilterPanel } from "./catalog-filters";
import { CatalogSearch } from "./catalog-search";
import { CourseDeck, CourseGrid } from "./course-grid";

export function CourseCatalog({ courses }: { courses: Course[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [view, setView] = useState<"kartu" | "daftar">("kartu");

  const filters = parseCatalogFilters(searchParams);
  const visible = filterCourses(courses, filters);
  const subjects = SUBJECTS.filter((subject) =>
    courses.some((c) => c.subject === subject),
  );
  const counts = facetCounts(courses, filters);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function resetFilters() {
    router.replace(pathname, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-5">
      <CatalogSearch
        value={filters.query}
        onSearch={(query) => setParam(FILTER_PARAM.query, query)}
      />
      <CatalogFilterPanel
        filters={filters}
        counts={counts}
        subjects={subjects}
        onLevelChange={(level: Level | null) =>
          setParam(FILTER_PARAM.level, level)
        }
        onSubjectChange={(subject: Subject | null) =>
          setParam(FILTER_PARAM.subject, subject && subjectToParam(subject))
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <ActiveFilters
          filters={filters}
          shown={visible.length}
          total={courses.length}
          onRemove={(key) => setParam(FILTER_PARAM[key], null)}
          onReset={resetFilters}
        />
        <div role="group" aria-label="Tampilan kelas" className="flex rounded-xl border-2 border-foreground bg-paper p-0.5">
          <ViewButton active={view === "kartu"} onClick={() => setView("kartu")}>
            <WalletCards aria-hidden className="size-4" />
            Geser kartu
          </ViewButton>
          <ViewButton active={view === "daftar"} onClick={() => setView("daftar")}>
            <LayoutGrid aria-hidden className="size-4" />
            Lihat semua
          </ViewButton>
        </div>
      </div>

      {visible.length > 0 ? (
        view === "kartu" ? (
          // A new filter is a new deck: start again from its first card.
          <CourseDeck
            key={`${filters.level}|${filters.subject}|${filters.query}`}
            courses={visible}
            label="Kartu kelas"
          />
        ) : (
          <CourseGrid courses={visible} />
        )
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 bg-background px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchX className="size-6" strokeWidth={2.25} />
          </span>
          <h3 className="text-xl font-semibold text-balance">
            {filters.query
              ? `Tidak ada kelas yang cocok dengan “${filters.query}”`
              : "Belum ada kelas untuk pilihan ini"}
          </h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            Coba kata lain, ganti jenjang atau mapel, atau lihat semua kelas.
          </p>
          <Button variant="outline" onClick={resetFilters}>
            Hapus filter
          </Button>
        </div>
      )}
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:h-9",
        active ? "bg-foreground text-paper" : "hover:bg-foreground/[0.06]",
      )}
    >
      {children}
    </button>
  );
}
