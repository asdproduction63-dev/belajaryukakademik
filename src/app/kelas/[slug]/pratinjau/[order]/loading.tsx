/** Instant skeleton for a preview lesson while it streams in. */
export default function PreviewLessonLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat materi"
      className="mx-auto w-full max-w-3xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-40 rounded bg-muted" />
      <div className="mt-4 h-4 w-56 rounded bg-muted" />
      <div className="mt-2 h-8 w-2/3 rounded bg-muted" />
      <div className="mt-5 aspect-video rounded-2xl bg-muted" />
      <div className="mt-5 h-16 rounded bg-muted" />
    </main>
  );
}
