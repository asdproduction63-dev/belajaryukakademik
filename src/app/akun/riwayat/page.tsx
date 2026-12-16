import { Receipt } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { HistoryItemCard } from "@/components/account/history-item-card";
import { buttonVariants } from "@/components/ui/button";
import { listHistory } from "@/lib/account/history-repository";
import { getSessionUser } from "@/lib/auth/session";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Riwayat transaksi",
  robots: { index: false },
};

/** Purchase history (PRD feature 10): every order with status and amount, newest first. */
export default async function HistoryPage() {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.accountHistory));
  if (user.role === "guru") redirect(routes.teacherPanel);

  const items = await listHistory(user.id);
  const paid = items.filter((item) => item.status === "paid");
  const spent = paid.reduce((sum, item) => sum + item.total, 0);

  if (items.length === 0) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Receipt aria-hidden className="size-6" strokeWidth={2.25} />
        </span>
        <h2 className="font-semibold">Belum ada transaksi</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Pembelian kelas akan tercatat di sini, lengkap dengan status dan
          nominalnya.
        </p>
        <Link
          href={routes.catalog}
          className={buttonVariants({ className: "mt-2 h-11 px-6 text-base" })}
        >
          Cari kelas
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="history-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="history-heading" className="text-lg font-semibold">
          Riwayat transaksi
        </h2>
        <p className="text-sm text-muted-foreground">
          {items.length} transaksi · {paid.length} lunas, total{" "}
          <span className="font-medium text-foreground tabular-nums">
            {formatRupiah(spent)}
          </span>
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.orderId}>
            <HistoryItemCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
