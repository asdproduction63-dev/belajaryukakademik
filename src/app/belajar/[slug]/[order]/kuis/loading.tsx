/** Instant skeleton while the quiz loads. */
export default function QuizLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat kuis"
      className="mx-auto w-full max-w-3xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-40 rounded bg-muted" />
      <div className="mt-5 h-10 w-2/3 rounded bg-muted" />
      <div className="mt-3 h-5 w-full max-w-md rounded bg-muted" />
      {[0, 1].map((question) => (
        <div key={question} className="mt-8 flex flex-col gap-2.5">
          <div className="h-6 w-3/4 rounded bg-muted" />
          {[0, 1, 2, 3].map((option) => (
            <div key={option} className="h-13 rounded-lg bg-muted" />
          ))}
        </div>
      ))}
    </main>
  );
}
