import { ChevronRight, RotateCcw } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/order-status-badge";
import type { HistoryItem } from "@/lib/account/history";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const dateTime = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** Where an order leads: pay it, open the course it bought, or pay again. */
function nextLink(item: HistoryItem): {
  href: string;
  label: string;
  primary: boolean;
  icon: typeof ChevronRight;
} {
  if (item.status === "pending") {
    return {
      href: routes.payment(item.orderId),
      label: "Lanjut bayar",
      primary: true,
      icon: ChevronRight,
    };
  }
  if (item.status === "paid") {
    return {
      href: routes.learn(item.course.slug),
      label: "Buka kelas",
      primary: false,
      icon: ChevronRight,
    };
  }
  // Expired or failed: a new order for the same course (PRD user flow step 10).
  return {
    href: routes.paymentRetry(item.orderId),
    label: "Coba lagi",
    primary: true,
    icon: RotateCcw,
  };
}

/** One purchase: course, amount, method, when, status, and its next step. */
export function HistoryItemCard({ item }: { item: HistoryItem }) {
  const step = nextLink(item);
  const when =
    item.status === "paid" && item.paidAt
      ? `Dibayar ${dateTime.format(new Date(item.paidAt))}`
      : item.status === "pending"
        ? `Bayar sebelum ${dateTime.format(new Date(item.expiresAt))}`
        : `Dipesan ${dateTime.format(new Date(item.createdAt))}`;

  return (
    <article className="flex flex-col gap-3 rounded-2xl border-2 border-foreground/12 bg-card p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderStatusBadge status={item.status} />
          <span className="text-xs text-muted-foreground">
            {item.course.level} · {item.course.subject}
          </span>
        </div>
        <h3 className="text-lg leading-snug font-semibold text-balance">
          {item.course.title}
        </h3>
        <p className="text-sm">
          <span className="font-semibold tabular-nums">
            {formatRupiah(item.total)}
          </span>
          <span className="text-muted-foreground"> · {item.methodLabel}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {when} · No. pesanan {item.orderId.slice(0, 8).toUpperCase()}
        </p>
      </div>
      <Link
        href={step.href}
        aria-label={`${step.label}: ${item.course.title}`}
        className={cn(
          buttonVariants({ variant: step.primary ? "default" : "outline" }),
          "h-11 shrink-0 sm:h-9",
        )}
      >
        {step.label}
        <step.icon aria-hidden />
      </Link>
    </article>
  );
}
