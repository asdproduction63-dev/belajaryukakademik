/** Instant skeleton while the quiz editor loads. */
export default function AdminQuizLoading() {
  return (
    <div aria-busy aria-label="Memuat kuis" className="flex max-w-3xl animate-pulse flex-col gap-4">
      <div className="h-5 w-36 rounded bg-muted" />
      <div className="h-9 w-48 rounded bg-muted" />
      <div className="h-80 rounded-2xl bg-muted" />
      <div className="h-24 rounded-2xl bg-muted" />
    </div>
  );
}
