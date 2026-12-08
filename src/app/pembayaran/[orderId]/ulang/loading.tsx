/** Instant skeleton while the re-payment page loads. */
export default function RetryPaymentLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat halaman bayar ulang"
      className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-36 rounded bg-muted" />
      <div className="mt-4 h-8 w-40 rounded bg-muted" />
      <div className="mt-4 h-28 rounded-2xl bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="h-72 rounded-2xl bg-muted" />
        <div className="h-56 rounded-2xl bg-muted" />
      </div>
    </main>
  );
}
