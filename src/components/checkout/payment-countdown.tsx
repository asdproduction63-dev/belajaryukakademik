"use client";

import { Clock, TimerOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

// Fixed zone so the server and the browser print the same deadline.
const deadlineFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * Milliseconds left until `expiresAt`. The first render uses `renderedAt` (the
 * server's clock) so server and browser markup match; then it follows the browser.
 */
export function useRemaining(expiresAt: string, renderedAt: number): number {
  const deadline = Date.parse(expiresAt);
  const [now, setNow] = useState(renderedAt);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return deadline - now;
}

/** Time left to pay, plus the absolute deadline for people who leave and come back. */
export function CountdownBanner({
  remaining,
  expiresAt,
}: {
  remaining: number;
  expiresAt: string;
}) {
  return (
    // Timer in its own column, so the label never squeezes it on narrow phones.
    <div className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-amber-950 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-100 dark:ring-amber-900">
      <Clock aria-hidden className="size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-sm font-medium">Sisa waktu bayar</p>
        <p className="text-xs">
          Batas waktu: {deadlineFormat.format(new Date(expiresAt))} WIB
        </p>
      </div>
      {/* Hidden from screen readers: a value changing every second is noise; the deadline says it once. */}
      <span
        className="shrink-0 font-mono text-xl font-bold tabular-nums"
        aria-hidden
      >
        {formatRemaining(remaining)}
      </span>
    </div>
  );
}

/** The order can no longer be paid; offer a fresh payment for the same course. */
/**
 * An order that can no longer be paid: its time ran out, or the provider
 * refused the payment. Either way the buyer pays again with a new order.
 */
export function ExpiredNotice({
  orderId,
  failed = false,
}: {
  orderId: string;
  failed?: boolean;
}) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <TimerOff className="size-6" strokeWidth={2.25} />
      </span>
      <h2 className="font-semibold">
        {failed ? "Pembayaran gagal" : "Pembayaran kedaluwarsa"}
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {failed
          ? "Penyedia pembayaran menolak pembayaran ini, jadi tidak ada dana yang ditarik. Coba lagi dengan metode yang sama atau metode lain."
          : "Waktu pembayaran pesanan ini sudah habis, jadi pesanan tidak bisa dibayar lagi. Tidak ada dana yang ditarik. Buat pembayaran baru untuk melanjutkan."}
      </p>
      <Link
        href={routes.paymentRetry(orderId)}
        className={buttonVariants({
          size: "lg",
          className: "mt-2 h-11 w-full px-6 text-base sm:w-auto",
        })}
      >
        Coba bayar lagi
      </Link>
    </section>
  );
}
