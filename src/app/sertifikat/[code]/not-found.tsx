import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

/** A mistyped or cut-off certificate link. */
export default function CertificateNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start gap-4 px-4 py-14">
      <h1 className="text-3xl leading-tight font-bold sm:text-4xl">Sertifikat tidak ditemukan</h1>
      <p className="max-w-prose">
        Kode di tautan ini tidak cocok dengan sertifikat mana pun. Periksa lagi apakah tautannya tersalin lengkap, atau
        minta tautan baru ke pemiliknya.
      </p>
      <Link href={routes.catalog} className={buttonVariants({ className: "h-11 text-base" })}>
        Lihat katalog kelas
      </Link>
    </main>
  );
}
