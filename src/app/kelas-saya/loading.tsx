/** Instant skeleton while the owned courses load. */
export default function MyCoursesLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat Kelas Saya"
      className="mx-auto w-full max-w-4xl flex-1 animate-pulse px-4 pt-6 pb-16"
    >
      <div className="h-8 w-40 rounded bg-muted" />
      <div className="mt-2 h-4 w-24 rounded bg-muted" />
      <div className="mt-8 h-6 w-16 rounded bg-muted" />
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="h-40 rounded-2xl bg-muted" />
        <div className="h-40 rounded-2xl bg-muted" />
      </div>
    </main>
  );
}
