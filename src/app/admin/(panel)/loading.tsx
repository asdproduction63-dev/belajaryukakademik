/** Instant skeleton for an admin page; the admin menu stays on screen. */
export default function AdminLoading() {
  return (
    <div aria-busy aria-label="Memuat panel admin" className="animate-pulse">
      <div className="h-8 w-40 rounded bg-muted" />
      <div className="mt-2 h-5 w-72 max-w-full rounded bg-muted" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((tile) => (
          <div key={tile} className="h-24 rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="mt-6 h-6 w-44 rounded bg-muted" />
      <div className="mt-3 h-80 rounded-2xl bg-muted" />
    </div>
  );
}
