"use client";

import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { checkOrderStatus } from "@/lib/payments/actions";
import type { Order, OrderStatus } from "@/lib/payments/types";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { CheckoutSteps } from "./checkout-steps";
import {
  CountdownBanner,
  ExpiredNotice,
  useRemaining,
} from "./payment-countdown";
import { MockPaymentControls } from "./mock-payment-controls";

const POLL_MS = 5000;

const HEADING: Record<OrderStatus, string> = {
  pending: "Menunggu pembayaran",
  paid: "Pembayaran berhasil",
  expired: "Pembayaran kedaluwarsa",
  failed: "Pembayaran gagal",
};

const timeFormat = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/**
 * Follows one order until it is paid, expires, or fails (PRD feature 9): asks for the status
 * every few seconds while the tab is visible, and right away when the buyer returns
 * from their banking app.
 */
export function PaymentStatusView({
  order,
  renderedAt,
  aside,
}: {
  order: Order;
  renderedAt: number;
  aside: React.ReactNode;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const remaining = useRemaining(order.expiresAt, renderedAt);
  // The deadline can pass between two checks; show it the moment it does.
  const shown: OrderStatus =
    status === "pending" && remaining <= 0 ? "expired" : status;

  const check = useCallback(async () => {
    setChecking(true);
    try {
      const latest = await checkOrderStatus(order.id);
      if (latest) setStatus(latest);
      setCheckedAt(new Date());
    } finally {
      setChecking(false);
    }
  }, [order.id]);

  useEffect(() => {
    if (shown !== "pending") return;
    const poll = () => {
      if (document.visibilityState === "visible") void check();
    };
    // First check right away: the order may have changed since the page was rendered.
    const first = setTimeout(poll, 0);
    const timer = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [shown, check]);

  return (
    <>
      <header className="mt-4 flex flex-col gap-3">
        <CheckoutSteps current={shown === "paid" ? 2 : 1} />
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{HEADING[shown]}</h1>
        {/* Says the outcome once when it changes; the visible heading is not live. */}
        <p role="status" className="sr-only">
          {shown === "pending" ? "" : HEADING[shown]}
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="flex flex-col gap-5">
          {shown === "paid" && <PaidNotice order={order} />}
          {(shown === "expired" || shown === "failed") && (
            <ExpiredNotice orderId={order.id} failed={shown === "failed"} />
          )}
          {shown === "pending" && (
            <>
              <CountdownBanner
                remaining={remaining}
                expiresAt={order.expiresAt}
              />
              <section className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-10 text-center border-2 border-foreground/10">
                <span className="relative flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Loader2
                    aria-hidden
                    className="size-6 animate-spin motion-reduce:animate-none"
                  />
                </span>
                <h2 className="font-semibold">
                  Kami belum menerima pembayaranmu
                </h2>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Halaman ini memeriksa status setiap {POLL_MS / 1000} detik.
                  Begitu pembayaran diterima, kelas langsung terbuka tanpa perlu
                  konfirmasi manual.
                </p>
                <div className="mt-2 flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
                  <Link
                    href={routes.payment(order.id)}
                    className={buttonVariants({
                      size: "lg",
                      className: "h-11 px-6 text-base",
                    })}
                  >
                    Lihat cara bayar
                  </Link>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={check}
                    disabled={checking}
                    className="h-11 px-6 text-base"
                  >
                    <RefreshCw
                      aria-hidden
                      className={cn(
                        checking && "animate-spin motion-reduce:animate-none",
                      )}
                    />
                    {checking ? "Memeriksa…" : "Periksa sekarang"}
                  </Button>
                </div>
                <p className="min-h-4 text-xs text-muted-foreground">
                  {checkedAt &&
                    `Terakhir diperiksa pukul ${timeFormat.format(checkedAt)}`}
                </p>
              </section>
              <MockPaymentControls
                orderId={order.id}
                onSettled={(latest) => latest && setStatus(latest)}
              />
            </>
          )}
        </div>
        <aside className="lg:sticky lg:top-20">{aside}</aside>
      </div>
    </>
  );
}

function PaidNotice({ order }: { order: Order }) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-10 text-center border-2 border-foreground/10">
      <span className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
        <CheckCircle2 aria-hidden className="size-7" strokeWidth={2.25} />
      </span>
      <h2 className="font-semibold">Kelas sudah terbuka di akunmu</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Pembayaran {order.method.label} untuk{" "}
        <span className="font-medium text-foreground">
          {order.course.title}
        </span>{" "}
        sudah diterima. Semua pertemuan bisa kamu buka sekarang.
      </p>
      <div className="mt-2 flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
        <Link
          href={routes.myCoursesAfterPurchase(order.course.slug)}
          className={buttonVariants({
            size: "lg",
            className: "h-11 px-6 text-base",
          })}
        >
          Buka Kelas Saya
        </Link>
        <Link
          href={routes.course(order.course.slug)}
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            className: "h-11 px-6 text-base",
          })}
        >
          Lihat detail kelas
        </Link>
      </div>
    </section>
  );
}
