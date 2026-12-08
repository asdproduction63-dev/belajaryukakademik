/** Instant skeleton while the course detail streams in after navigation. */
export default function CourseDetailLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat kelas"
      className="mx-auto w-full max-w-6xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-36 rounded bg-muted" />
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-3">
          <div className="aspect-[16/9] rounded-2xl bg-muted lg:hidden" />
          <div className="h-5 w-28 rounded-full bg-muted" />
          <div className="h-8 w-4/5 rounded bg-muted" />
          <div className="h-4 w-48 rounded bg-muted" />
          <div className="mt-6 h-24 rounded-lg bg-muted" />
        </div>
        <div className="hidden h-96 rounded-2xl bg-muted lg:block" />
      </div>
    </main>
  );
}
