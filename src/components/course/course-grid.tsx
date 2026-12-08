import { CourseCard, type CourseCardData } from "./course-card";

export function CourseGrid({
  courses,
}: {
  courses: (CourseCardData & { id: string })[];
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <li key={course.id} className="flex">
          <CourseCard course={course} />
        </li>
      ))}
    </ul>
  );
}
