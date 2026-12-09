import { MOCK_COURSES } from "./mock-data";
import { PREVIEW_MATERIAL } from "./preview-material";
import { syllabusTopics, type Course, type Lesson } from "./types";

/**
 * Builds `course.lessonCount` lessons by spreading the syllabus topics across them,
 * ending with a practice session. The first lesson (two for long courses) is a free preview.
 */
function buildLessons(course: Course): Lesson[] {
  const topics = syllabusTopics(course.syllabus);
  const total = course.lessonCount;
  if (total === 0 || topics.length === 0) return [];

  const taught = total > topics.length ? total - 1 : total;
  const lessons: Lesson[] = [];
  for (let i = 0; i < taught; i++) {
    const topicIndex = Math.floor((i * topics.length) / taught);
    const first = Math.ceil((topicIndex * taught) / topics.length);
    const next = Math.ceil(((topicIndex + 1) * taught) / topics.length);
    const parts = next - first;
    const topic = topics[topicIndex];
    const isPreview = i === 0 || (i === 1 && total >= 12);
    const summary = `Ringkasan materi ${topic.toLowerCase()}: konsep inti, contoh soal, dan langkah penyelesaiannya dijelaskan bertahap.`;
    lessons.push({
      id: `${course.id}-l${i + 1}`,
      courseId: course.id,
      title: parts > 1 ? `${topic} (bagian ${i - first + 1})` : topic,
      orderIndex: i + 1,
      // Every third lesson is reading-only, to exercise text lessons in the UI.
      videoUrl: i % 3 === 2 ? null : `mock://video/${course.slug}/${i + 1}`,
      // Previews carry real sample material; locked lessons keep a one-line summary.
      content:
        (isPreview && PREVIEW_MATERIAL[`${course.slug}#${i + 1}`]) || summary,
      isPreview,
      startsAt: null,
    });
  }
  if (taught < total) {
    lessons.push({
      id: `${course.id}-l${total}`,
      courseId: course.id,
      title: "Latihan soal dan pembahasan",
      orderIndex: total,
      videoUrl: `mock://video/${course.slug}/${total}`,
      content:
        "Kumpulan soal campuran dari semua topik beserta pembahasan lengkap.",
      isPreview: false,
      startsAt: null,
    });
  }
  return lessons;
}

export const MOCK_LESSONS: Lesson[] = MOCK_COURSES.flatMap(buildLessons);
