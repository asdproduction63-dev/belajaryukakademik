import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STATUS_LABEL, type HistoryStatus } from "@/lib/account/history";
import { requireAdmin } from "@/lib/admin/guard";
import { TRANSACTION_STATUSES, parseTransactionQuery } from "@/lib/admin/transactions";
import { listTransactions } from "@/lib/admin/transactions-repository";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Transaksi · Panel admin" };

const dateTime = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function filterHref(status: HistoryStatus | null, q: string, page = 1) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${routes.adminTransactions}?${query}` : routes.adminTransactions;
}

/** Every order with its status (PRD feature 15), filtered by status and searched by buyer or course. */
export default async function AdminTransactionsPage({
  searchParams,
}: PageProps<"/admin/transaksi">) {
  await connection();
  if (!(await requireAdmin(routes.adminTransactions))) return <AdminForbidden />;

  const params = await searchParams;
  const query = parseTransactionQuery({
    get: (name) => (typeof params[name] === "string" ? params[name] : null),
  });
  const { status, q } = query;
  const list = await listTransactions(query);
  const shown = list.items;

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold leading-tight">Transaksi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {list.total} pesanan · lunas{" "}
          <span className="font-medium text-foreground tabular-nums">
            {formatRupiah(list.paidTotal)}
          </span>
        </p>
      </header>

      <form role="search" action={routes.adminTransactions} className="flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="q" className="sr-only">
          Cari pembeli, email, kelas, atau nomor pesanan
        </label>
        <Input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Cari pembeli, email, kelas, no. pesanan"
          className="h-11 flex-1 px-3 sm:h-9"
        />
        <Button type="submit" variant="outline" className="h-11 sm:h-9" aria-label="Cari">
          <Search aria-hidden />
          <span className="max-sm:hidden">Cari</span>
        </Button>
      </form>

      <nav aria-label="Saring status" className="-mx-4 overflow-x-auto px-4">
        <ul className="flex gap-2">
          {[null, ...TRANSACTION_STATUSES].map((item) => {
            const active = item === status;
            return (
              <li key={item ?? "all"} className="shrink-0">
                <Link
                  href={filterHref(item, q)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors sm:min-h-8",
                    active
                      ? "bg-primary text-primary-foreground ring-primary"
                      : "ring-foreground/15 hover:bg-muted",
                  )}
                >
                  {item ? STATUS_LABEL[item] : "Semua"}
                  <span className={cn("tabular-nums", active ? "opacity-80" : "text-muted-foreground")}>
                    {item ? list.counts[item] : list.counts.all}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
          <p className="font-medium">Tidak ada pesanan yang cocok</p>
          <p className="text-sm text-muted-foreground">
            Coba kata kunci lain atau lihat semua status.
          </p>
          <Link
            href={routes.adminTransactions}
            className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
          >
            Hapus saringan
          </Link>
        </div>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border-2 border-foreground/15 bg-card">
          {shown.map((item) => (
            <li key={item.orderId}>
              <Link
                href={routes.adminTransaction(item.orderId)}
                className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.course.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.buyer.name} · {item.method.label} ·{" "}
                      {dateTime.format(new Date(item.createdAt))}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatRupiah(item.total)}
                    </span>
                    <OrderStatusBadge status={item.status} />
                  </div>
                </div>
                <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {list.pageCount > 1 && (
        <nav aria-label="Halaman transaksi" className="flex items-center justify-between gap-2 text-sm">
          {list.page > 1 ? (
            <Link
              href={filterHref(status, q, list.page - 1)}
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline sm:min-h-8"
            >
              <ChevronLeft aria-hidden className="size-4" />
              Lebih baru
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground tabular-nums">
            Halaman {list.page} dari {list.pageCount}
          </span>
          {list.page < list.pageCount ? (
            <Link
              href={filterHref(status, q, list.page + 1)}
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline sm:min-h-8"
            >
              Lebih lama
              <ChevronRight aria-hidden className="size-4" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
