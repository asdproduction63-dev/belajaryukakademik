import { BookOpen } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

/** Shown wherever a paid class would be paid for, while payments are closed. */
export function PaymentsClosedNotice({ oldOrder = false }: { oldOrder?: boolean }) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-2xl border-2 border-foreground/15 bg-card p-5">
      <h2 className="font-semibold">Pembayaran belum tersedia</h2>
      <p className="text-sm text-muted-foreground">
        Kelas berbayar belum bisa dibeli dari situs ini. Kelas gratis tetap bisa
        kamu ikuti.
        {oldOrder &&
          " Jangan mentransfer ke nomor virtual account atau QRIS yang pernah tampil untuk pesanan ini."}
      </p>
      <Link href={routes.catalog} className={buttonVariants({ className: "h-11 w-full sm:h-9 sm:w-auto" })}>
        <BookOpen aria-hidden />
        Lihat kelas lain
      </Link>
    </section>
  );
}
