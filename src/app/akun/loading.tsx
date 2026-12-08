/** Instant skeleton for an account tab while it loads; the layout stays on screen. */
export default function AccountLoading() {
  return (
    <div aria-busy aria-label="Memuat akun" className="animate-pulse">
      <div className="h-24 rounded-xl bg-muted" />
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="h-20 rounded-xl sm:h-16 bg-muted" />
        <div className="h-20 rounded-xl sm:h-16 bg-muted" />
        <div className="h-20 rounded-xl sm:h-16 bg-muted" />
      </div>
    </div>
  );
}
