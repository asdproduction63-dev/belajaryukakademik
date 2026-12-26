/** Instant skeleton in the shape of the page: the band, then the body. */
export default function MyCoursesLoading() {
  return (
    <main aria-busy aria-label="Memuat Kelas Saya" className="flex-1 animate-pulse">
      <div className="border-b-2 border-foreground/15 bg-secondary">
        <div className="mx-auto w-full max-w-6xl px-4 pt-7 pb-8 sm:pt-10 sm:pb-11">
          <div className="h-5 w-32 rounded bg-foreground/10" />
          <div className="mt-4 h-10 w-3/4 max-w-xl rounded-lg bg-foreground/10" />
          <div className="mt-4 h-5 w-1/2 max-w-sm rounded bg-foreground/10" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-3xl bg-muted" />
          <div className="h-80 rounded-3xl bg-muted" />
        </div>
      </div>
    </main>
  );
}
