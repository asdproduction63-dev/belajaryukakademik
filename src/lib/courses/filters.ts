import {
  LEVELS,
  SUBJECTS,
  type Course,
  type Level,
  type Subject,
} from "./types";

export type CatalogFilters = {
  level: Level | null;
  subject: Subject | null;
  /** Free-text title search; empty string means no search. */
  query: string;
};

export const EMPTY_FILTERS: CatalogFilters = {
  level: null,
  subject: null,
  query: "",
};

/** Query-string keys, in Indonesian so shared links read naturally. */
export const FILTER_PARAM = {
  level: "jenjang",
  subject: "mapel",
  query: "q",
} as const;

export function subjectToParam(subject: Subject): string {
  return subject.toLowerCase().replaceAll(" ", "-");
}

type ParamReader = { get(name: string): string | null };

export function parseCatalogFilters(params: ParamReader): CatalogFilters {
  const rawLevel = params.get(FILTER_PARAM.level)?.toUpperCase();
  const rawSubject = params.get(FILTER_PARAM.subject)?.toLowerCase();
  return {
    level: LEVELS.find((level) => level === rawLevel) ?? null,
    subject:
      SUBJECTS.find((subject) => subjectToParam(subject) === rawSubject) ??
      null,
    query: (params.get(FILTER_PARAM.query) ?? "").trim().slice(0, 100),
  };
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.level !== null || filters.subject !== null || filters.query !== ""
  );
}

/** Lowercase and strip diacritics so "matematika" matches "Matematika". */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

type FilterableCourse = Pick<Course, "level" | "subject" | "title">;

function matches(
  course: FilterableCourse,
  { level, subject, query }: CatalogFilters,
): boolean {
  if (level && course.level !== level) return false;
  if (subject && course.subject !== subject) return false;
  if (query) {
    const haystack = normalize(`${course.title} ${course.subject}`);
    // Every word must appear somewhere, in any order: "fisika 10" finds "Fisika SMA Kelas 10".
    return normalize(query)
      .split(/\s+/)
      .every((word) => haystack.includes(word));
  }
  return true;
}

/** All active criteria are combined with AND. */
export function filterCourses<T extends FilterableCourse>(
  courses: T[],
  filters: CatalogFilters,
): T[] {
  return courses.filter((course) => matches(course, filters));
}

/**
 * How many courses each option would show, given the *other* active filters.
 * Lets the panel show "SMP (3)" while a subject is selected.
 */
export function facetCounts(
  courses: FilterableCourse[],
  filters: CatalogFilters,
) {
  const level = Object.fromEntries(
    LEVELS.map((value) => [
      value,
      courses.filter((c) => matches(c, { ...filters, level: value })).length,
    ]),
  ) as Record<Level, number>;
  const subject = Object.fromEntries(
    SUBJECTS.map((value) => [
      value,
      courses.filter((c) => matches(c, { ...filters, subject: value })).length,
    ]),
  ) as Record<Subject, number>;
  const allLevels = courses.filter((c) =>
    matches(c, { ...filters, level: null }),
  ).length;
  const allSubjects = courses.filter((c) =>
    matches(c, { ...filters, subject: null }),
  ).length;
  return { level, subject, allLevels, allSubjects };
}

export type FacetCounts = ReturnType<typeof facetCounts>;
