/** Instant skeleton while the payment methods load. */
export default function PaymentMethodLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat metode pembayaran"
      className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-40 rounded bg-muted" />
      <div className="mt-4 h-6 w-64 rounded bg-muted" />
      <div className="mt-3 h-8 w-72 rounded bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-2">
          <div className="mb-2 h-6 w-32 rounded bg-muted" />
          <div className="h-16 rounded-2xl bg-muted" />
          <div className="mt-4 mb-2 h-6 w-48 rounded bg-muted" />
          <div className="h-16 rounded-2xl bg-muted" />
          <div className="h-16 rounded-2xl bg-muted" />
          <div className="h-16 rounded-2xl bg-muted" />
        </div>
        <div className="h-72 rounded-2xl bg-muted" />
      </div>
    </main>
  );
}
