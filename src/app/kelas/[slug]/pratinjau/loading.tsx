/** Instant skeleton for the free-preview list while it streams in. */
export default function PreviewListLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat materi"
      className="mx-auto w-full max-w-3xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-40 rounded bg-muted" />
      <div className="mt-4 h-4 w-24 rounded bg-muted" />
      <div className="mt-3 h-8 w-3/4 rounded bg-muted" />
      <div className="mt-3 h-4 w-full rounded bg-muted" />
      <div className="mt-6 flex flex-col gap-px overflow-hidden rounded-2xl">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-16 bg-muted" />
        ))}
      </div>
    </main>
  );
}
