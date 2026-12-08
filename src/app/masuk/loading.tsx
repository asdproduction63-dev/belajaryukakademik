/** Instant skeleton while the sign-in page reads its redirect target. */
export default function SignInLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat halaman masuk"
      className="mx-auto w-full max-w-md flex-1 animate-pulse px-4 pt-8 pb-16 sm:pt-14"
    >
      <div className="h-80 rounded-2xl bg-muted" />
    </main>
  );
}
