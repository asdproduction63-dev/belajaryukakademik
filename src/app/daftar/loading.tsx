/** Instant skeleton while the sign-up page reads its redirect target. */
export default function SignUpLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat halaman daftar"
      className="mx-auto w-full max-w-md flex-1 animate-pulse px-4 pt-8 pb-16 sm:pt-14"
    >
      <div className="h-96 rounded-2xl bg-muted" />
    </main>
  );
}
