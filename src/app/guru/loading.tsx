/** Instant skeleton for the teacher panel while the session and page load. */
export default function TeacherPanelLoading() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-16">
      <div aria-busy aria-label="Memuat panel guru" className="animate-pulse">
        <div className="h-9 w-48 rounded-lg bg-muted" />
        <div className="mt-3 h-4 w-full max-w-md rounded bg-muted" />
        <div className="mt-6 h-24 rounded-2xl bg-muted" />
        <div className="mt-6 h-72 rounded-2xl bg-muted" />
      </div>
    </main>
  );
}
