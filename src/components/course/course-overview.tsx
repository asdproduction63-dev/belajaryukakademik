import { CircleCheck } from "lucide-react";

import { syllabusTopics, type Course } from "@/lib/courses/types";

/** Split on blank lines so admins can write multi-paragraph descriptions. */
function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function CourseOverview({
  course,
}: {
  course: Pick<Course, "description" | "syllabus">;
}) {
  const about = paragraphs(course.description);
  const topics = syllabusTopics(course.syllabus);

  return (
    <>
      <section aria-labelledby="about-heading" className="flex flex-col gap-2">
        <h2 id="about-heading" className="text-2xl font-bold">
          Tentang kelas ini
        </h2>
        {about.length > 0 ? (
          <div className="flex max-w-prose flex-col gap-3 leading-relaxed text-muted-foreground">
            {about.map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        ) : (
          <Fallback>
            Deskripsi lengkap kelas ini sedang disiapkan. Lihat daftar materi di
            bawah untuk gambaran isi kelas.
          </Fallback>
        )}
      </section>

      <section
        aria-labelledby="syllabus-heading"
        className="flex flex-col gap-3"
      >
        <h2 id="syllabus-heading" className="text-2xl font-bold">
          Yang akan dipelajari
        </h2>
        {topics.length > 0 ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {topics.map((topic, index) => (
              <li
                key={index}
                className="flex gap-2 rounded-xl border-2 border-foreground/12 bg-card px-4 py-3 font-medium"
              >
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                {topic}
              </li>
            ))}
          </ul>
        ) : (
          <Fallback>
            Silabus kelas ini sedang disusun dan akan segera ditampilkan.
          </Fallback>
        )}
      </section>
    </>
  );
}

function Fallback({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
      {children}
    </p>
  );
}
