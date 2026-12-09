import type { Level, Subject } from "@/lib/courses/types";

/** Mirrors the `teachers` table; safe to send to the browser. */
export type Teacher = {
  id: string;
  name: string;
  headline: string;
  subjects: Subject[];
  levels: Level[];
  bio: string;
  education: string | null;
  photoUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
};

/** Up to two initials for a teacher without a photo ("Siti Aminah" → "SA"). */
export function initials(name: string): string {
  const words = name
    .replace(/[^\p{L}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const picked = words.length > 1 ? [words[0], words.at(-1)!] : words;
  return picked.map((word) => word[0]!.toUpperCase()).join("") || "?";
}
