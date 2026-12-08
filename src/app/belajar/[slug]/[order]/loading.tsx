/** Instant skeleton while the lesson loads. */
export default function ClassroomLessonLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat materi"
      className="mx-auto w-full max-w-3xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-48 rounded bg-muted" />
      <div className="mt-4 h-4 w-32 rounded bg-muted" />
      <div className="mt-2 h-8 w-3/4 rounded bg-muted" />
      <div className="mt-5 aspect-video w-full rounded-2xl bg-muted" />
      <div className="mt-5 h-6 w-32 rounded bg-muted" />
      <div className="mt-2 h-4 w-full rounded bg-muted" />
      <div className="mt-2 h-4 w-5/6 rounded bg-muted" />
    </main>
  );
}
