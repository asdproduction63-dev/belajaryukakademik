import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireAdmin } from "@/lib/admin/guard";
import { findTransaction } from "@/lib/admin/transactions-repository";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Detail transaksi · Panel admin" };

const dateTime = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});
const at = (iso: string) => dateTime.format(new Date(iso));

/** One order: what was bought, by whom, how it was paid, and what happened to it. */
export default async function AdminTransactionPage({
  params,
}: PageProps<"/admin/transaksi/[orderId]">) {
  await connection();
  const { orderId } = await params;
  if (!(await requireAdmin(routes.adminTransaction(orderId)))) return <AdminForbidden />;

  const order = await findTransaction(orderId);
  if (!order) notFound();

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <Link
        href={routes.adminTransactions}
        className="inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Semua transaksi
      </Link>

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-bold leading-tight">
            Pesanan {order.orderId.slice(0, 8).toUpperCase()}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-xs break-all text-muted-foreground">ID lengkap: {order.orderId}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="Rincian pembayaran" className="sm:col-span-2">
          <Row label="Kelas">
            <Link
              href={routes.adminCourseEdit(order.course.id)}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {order.course.title}
            </Link>
          </Row>
          <Row label="Harga kelas">{formatRupiah(order.amount)}</Row>
          <Row label={`Biaya ${order.method.label}`}>{formatRupiah(order.fee)}</Row>
          <Row label="Total dibayar pembeli" strong>
            {formatRupiah(order.total)}
          </Row>
        </Panel>

        <Panel title="Pembeli">
          <Row label="Nama">{order.buyer.name}</Row>
          <Row label="Email">
            <span className="break-all">{order.buyer.email}</span>
          </Row>
        </Panel>

        <Panel title="Pembayaran">
          <Row label="Metode">{order.method.label}</Row>
          <Row label="Ref. penyedia">
            <span className="font-mono text-xs">{order.providerRef ?? "Belum ada"}</span>
          </Row>
          <Row label="Dibuat">{at(order.createdAt)}</Row>
          {order.paidAt ? (
            <Row label="Dibayar">{at(order.paidAt)}</Row>
          ) : (
            <Row label="Batas bayar">{at(order.expiresAt)}</Row>
          )}
        </Panel>
      </div>

      <section aria-labelledby="timeline-heading" className="flex flex-col gap-3">
        <h2 id="timeline-heading" className="font-semibold">
          Linimasa
        </h2>
        <ol className="flex flex-col gap-3 border-l-2 pl-4">
          {order.events.map((event, index) => (
            <li key={index} className="relative flex flex-col gap-0.5">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full bg-primary ring-4 ring-background"
              />
              <span className="text-sm">{event.label}</span>
              {event.at ? (
                <time dateTime={event.at} className="text-xs text-muted-foreground">
                  {at(event.at)}
                </time>
              ) : (
                <span className="text-xs text-muted-foreground">Waktu tidak tercatat</span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Panel({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`flex flex-col gap-3 rounded-2xl p-4 border-2 border-foreground/10 ${className ?? ""}`}>
      <h2 className="font-semibold">{title}</h2>
      <dl className="flex flex-col gap-2 text-sm">{children}</dl>
    </section>
  );
}

function Row({
  label,
  strong = false,
  children,
}: {
  label: string;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 ${strong ? "border-t pt-2 font-semibold" : ""}`}
    >
      <dt className={strong ? "" : "text-muted-foreground"}>{label}</dt>
      <dd className="min-w-0 text-right tabular-nums">{children}</dd>
    </div>
  );
}
