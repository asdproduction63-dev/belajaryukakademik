/** Instant skeleton while the certificate loads. */
export default function CertificateLoading() {
  return (
    <main
      aria-busy
      aria-label="Memuat sertifikat"
      className="mx-auto w-full max-w-6xl flex-1 animate-pulse px-4 pt-10 pb-16"
    >
      <div className="h-11 w-64 rounded-lg bg-muted" />
      <div className="mt-8 h-[32rem] rounded-2xl bg-muted md:aspect-[297/210] md:h-auto" />
    </main>
  );
}
