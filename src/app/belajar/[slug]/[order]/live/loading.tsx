/** Instant skeleton while the room is checked. */
export default function LiveRoomLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat ruang live"
      className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-4 pb-16"
    >
      <div className="mt-5 h-5 w-48 rounded bg-muted" />
      <div className="mt-4 h-8 w-3/4 rounded bg-muted" />
      <div className="mt-5 aspect-video w-full rounded-2xl bg-muted" />
    </main>
  );
}
