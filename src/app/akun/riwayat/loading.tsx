/** Instant skeleton for the purchase history; the account tabs stay on screen. */
export default function HistoryLoading() {
  return (
    <div aria-busy aria-label="Memuat riwayat transaksi" className="animate-pulse">
      <div className="flex flex-wrap justify-between gap-2">
        <div className="h-6 w-40 rounded bg-muted" />
        <div className="h-5 w-56 rounded bg-muted" />
      </div>
      <div className="mt-3 flex flex-col gap-3">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-32 rounded-2xl bg-muted sm:h-28" />
        ))}
      </div>
    </div>
  );
}
