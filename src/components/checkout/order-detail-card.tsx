import { formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/payments/types";

/** What this order costs and its number, shown beside every payment step. */
export function OrderDetailCard({ order }: { order: Order }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 border-2 border-foreground/10">
      <h2 className="font-semibold">Rincian pesanan</h2>
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="min-w-0">{order.course.title}</dt>
          <dd className="shrink-0 tabular-nums">
            {formatRupiah(order.amount)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 text-muted-foreground">
          <dt>Biaya {order.method.label}</dt>
          <dd className="shrink-0 tabular-nums">{formatRupiah(order.fee)}</dd>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-4 border-t pt-3 text-base font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatRupiah(order.total)}</dd>
        </div>
      </dl>
      <p className="border-t pt-3 text-xs text-muted-foreground">
        Nomor pesanan
        <span className="mt-0.5 block font-mono text-foreground [overflow-wrap:anywhere]">
          {order.id}
        </span>
      </p>
    </div>
  );
}
