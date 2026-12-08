import {
  Atom,
  BookOpen,
  Calculator,
  Dna,
  FlaskConical,
  Languages,
  Leaf,
  type LucideIcon,
} from "lucide-react";

import type { Course, Subject } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

const SUBJECT_STYLE: Record<Subject, { icon: LucideIcon; className: string }> =
  {
    Matematika: { icon: Calculator, className: "bg-sky-100 text-sky-700" },
    IPA: { icon: Leaf, className: "bg-emerald-100 text-emerald-700" },
    Fisika: { icon: Atom, className: "bg-indigo-100 text-indigo-700" },
    Kimia: { icon: FlaskConical, className: "bg-amber-100 text-amber-700" },
    Biologi: { icon: Dna, className: "bg-lime-100 text-lime-700" },
    "Bahasa Indonesia": {
      icon: BookOpen,
      className: "bg-rose-100 text-rose-700",
    },
    "Bahasa Inggris": {
      icon: Languages,
      className: "bg-violet-100 text-violet-700",
    },
  };

export function CourseThumbnail({
  course,
  className,
}: {
  course: Pick<Course, "title" | "subject" | "thumbnailUrl">;
  className?: string;
}) {
  if (course.thumbnailUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote hosts are not configured yet
      <img
        src={course.thumbnailUrl}
        alt=""
        className={cn("aspect-[16/9] w-full object-cover", className)}
      />
    );
  }

  const { icon: Icon, className: tone } = SUBJECT_STYLE[course.subject];
  return (
    <div
      aria-hidden
      className={cn(
        "flex aspect-[16/9] w-full items-center justify-center",
        tone,
        className,
      )}
    >
      <Icon className="size-12" strokeWidth={1.5} />
    </div>
  );
}
