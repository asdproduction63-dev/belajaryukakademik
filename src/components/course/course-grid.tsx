import { CardRail } from "@/components/ui/card-rail";

import { CourseCard, type CourseCardData } from "./course-card";

type Props = { courses: (CourseCardData & { id: string })[] };

/** Every course at once, for comparing. */
export function CourseGrid({ courses }: Props) {
  return (
    <ul className="grid gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <li key={course.id} className="flex">
          <CourseCard course={course} compact />
        </li>
      ))}
    </ul>
  );
}

/** The same courses as a deck to slide through. The next card always peeks in. */
export function CourseDeck({ courses, label }: Props & { label: string }) {
  return (
    <CardRail label={label} unit="kelas" itemClassName="w-[76vw] max-w-[19.5rem] sm:w-[19.5rem]">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </CardRail>
  );
}
