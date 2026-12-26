export const LEVELS = ["SD", "SMP", "SMA"] as const;
export type Level = (typeof LEVELS)[number];

export const SUBJECTS = [
  "Matematika",
  "IPA",
  "Fisika",
  "Kimia",
  "Biologi",
  "Bahasa Indonesia",
  "Bahasa Inggris",
] as const;
export type Subject = (typeof SUBJECTS)[number];

/** Mirrors the `courses` table in the PRD (price is an integer in Rupiah). */
export type Course = {
  id: string;
  title: string;
  slug: string;
  level: Level;
  subject: Subject;
  description: string;
  syllabus: string;
  price: number;
  thumbnailUrl: string | null;
  isPublished: boolean;
  createdAt: number;
  lessonCount: number;
  /** Set for the catalog only: the course page has a free sample quiz. */
  hasSampleQuiz?: boolean;
};

/** The syllabus is stored as one text field, topics separated by ";". */
export function syllabusTopics(syllabus: string): string[] {
  return syllabus
    .split(";")
    .map((topic) => topic.trim())
    .filter(Boolean);
}

/** Mirrors the `lessons` table in the PRD. */
export type Lesson = {
  id: string;
  courseId: string;
  title: string;
  orderIndex: number;
  videoUrl: string | null;
  content: string | null;
  isPreview: boolean;
  /** Live session start (ms), public; the meeting link never leaves owner-only queries. */
  startsAt: number | null;
};
