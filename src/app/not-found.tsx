import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-20 text-center">
      <h1 className="text-xl font-bold">Halaman tidak ditemukan</h1>
      <p className="text-muted-foreground">
        Kelas atau halaman yang kamu cari tidak ada, atau sudah tidak tersedia.
      </p>
      <Link
        href={routes.catalog}
        className={buttonVariants({ className: "mt-2" })}
      >
        Lihat semua kelas
      </Link>
    </main>
  );
}
