import { BookOpen, ChevronRight, Clock, Receipt, Wallet } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireAdmin } from "@/lib/admin/guard";
import { getAdminOverview } from "@/lib/admin/overview-repository";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const time = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** Admin home: how the catalog and sales stand, and the latest orders. */
export default async function AdminHomePage() {
  await connection();
  const admin = await requireAdmin(routes.admin);
  if (!admin) return <AdminForbidden />;

  const overview = await getAdminOverview();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold leading-tight">Ringkasan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Halo, {admin.name}. Ini keadaan katalog dan penjualan hari ini.
        </p>
      </header>

      <section
        aria-label="Angka utama"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        <Stat
          icon={Wallet}
          label="Pendapatan bulan ini"
          value={formatRupiah(overview.month.revenue)}
          note={`${overview.month.paidOrders} pesanan lunas`}
          lead
        />
        <Stat
          icon={Receipt}
          label="Pesanan hari ini"
          value={String(overview.orders.today)}
        />
        <Stat
          icon={Clock}
          label="Menunggu pembayaran"
          value={String(overview.orders.pending)}
          href={`${routes.adminTransactions}?status=pending`}
        />
        <Stat
          icon={BookOpen}
          label="Kelas tayang"
          value={String(overview.courses.published)}
          note={`${overview.courses.hidden} disembunyikan`}
          href={routes.adminCourses}
        />
      </section>

      <section aria-labelledby="recent-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="recent-heading" className="text-xl font-semibold">
            Transaksi terbaru
          </h2>
          <Link
            href={routes.adminTransactions}
            className="inline-flex min-h-11 items-center gap-0.5 text-sm font-medium text-primary hover:underline sm:min-h-0"
          >
            Lihat semua
            <ChevronRight aria-hidden className="size-4" />
          </Link>
        </div>
        {overview.recentOrders.length === 0 && (
          <p className="rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-10 text-center text-sm text-muted-foreground">
            Belum ada pesanan. Pesanan baru muncul di sini begitu siswa checkout.
          </p>
        )}
        <ul className="divide-y overflow-hidden rounded-2xl border-2 border-foreground/15 empty:hidden bg-card">
          {overview.recentOrders.map((order) => (
            <li key={order.orderId}>
              <Link
                href={routes.adminTransaction(order.orderId)}
                className="flex flex-col gap-1.5 p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {order.course.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.buyer.name} · {order.method.label} ·{" "}
                    {time.format(new Date(order.createdAt))}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                  <span className="text-sm font-semibold tabular-nums">
                    {formatRupiah(order.total)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  note,
  href,
  lead = false,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  note?: string;
  href?: string;
  /** The figure the page is about: full width, on indigo. */
  lead?: boolean;
}) {
  const body = (
    <>
      <span className={cn("flex items-center gap-1.5 text-sm", !lead && "text-muted-foreground")}>
        <Icon aria-hidden className="size-4 shrink-0" />
        {label}
      </span>
      <span className={cn("font-display font-bold tabular-nums", lead ? "text-4xl sm:text-5xl" : "text-3xl")}>
        {value}
      </span>
      {note && <span className={cn("text-sm", !lead && "text-muted-foreground")}>{note}</span>}
    </>
  );
  const box = cn(
    "flex min-w-0 flex-col gap-1 rounded-2xl border-2 p-4 sm:p-5",
    lead
      ? "col-span-2 border-foreground bg-primary text-paper sm:col-span-3"
      : "border-foreground/12 bg-card",
    // Three small figures on a two-column phone: the last one takes the row.
    "last:max-sm:col-span-2",
  );
  return href ? (
    <Link
      href={href}
      className={`${box} transition-colors hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
    >
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}
