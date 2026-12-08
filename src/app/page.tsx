import { Suspense } from "react";

import { CatalogEmptyState } from "@/components/course/catalog-empty-state";
import { CourseCatalog } from "@/components/course/course-catalog";
import { CourseGrid } from "@/components/course/course-grid";
import { getPublishedCourses } from "@/lib/courses/queries";

export default async function CatalogPage() {
  const courses = await getPublishedCourses();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16">
      <section className="py-5 sm:py-10">
        <h1 className="text-xl font-bold tracking-tight text-balance sm:text-3xl">
          Kelas online SD, SMP, dan SMA
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:mt-2 sm:text-base">
          Harga tertera di setiap kelas, tanpa biaya tersembunyi. Bayar lewat
          QRIS, transfer bank, atau kartu, lalu kelas langsung terbuka.
        </p>
      </section>

      <section aria-labelledby="catalog-heading">
        <h2 id="catalog-heading" className="sr-only">
          Daftar kelas
        </h2>
        {courses.length === 0 ? (
          <CatalogEmptyState />
        ) : (
          // Filters read the URL on the client; the prerendered fallback is the full list.
          <Suspense fallback={<CourseGrid courses={courses} />}>
            <CourseCatalog courses={courses} />
          </Suspense>
        )}
      </section>
    </main>
  );
}
