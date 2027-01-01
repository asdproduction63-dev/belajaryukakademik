import { ArrowLeft, BookOpen, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import { PaymentMethodPicker } from "@/components/checkout/payment-method-picker";
import { PaymentsClosedNotice } from "@/components/checkout/payments-closed-notice";
import { buttonVariants } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { findHistoryItem } from "@/lib/account/history-repository";
import { getSessionUser } from "@/lib/auth/session";
import { buildCheckoutQuote } from "@/lib/checkout/quote";
import { getPublishedCourseBySlug } from "@/lib/courses/queries";
import { formatRupiah } from "@/lib/format";
import { retryPayment } from "@/lib/payments/actions";
import { checkoutClosed } from "@/lib/payments/availability";
import { ownsCourse } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Bayar ulang",
  robots: { index: false },
};

const dateTime = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const WHY = {
  expired: "Waktu pembayarannya habis sebelum pembayaran masuk.",
  failed: "Pembayarannya ditolak oleh penyedia pembayaran.",
} as const;

/**
 * Pay again for an expired or failed order (PRD feature 9, user flow step 10):
 * the old order stays in the history; a new one is made for the same course,
 * starting from the method used before.
 */
export default async function RetryPaymentPage({
  params,
}: PageProps<"/pembayaran/[orderId]/ulang">) {
  await connection();
  const { orderId } = await params;
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.paymentRetry(orderId)));

  const item = await findHistoryItem(user.id, orderId);
  if (!item) notFound();
  // Still open or already paid: nothing to retry.
  if (item.status === "pending") redirect(routes.payment(item.orderId));
  if (item.status === "paid") redirect(routes.learn(item.course.slug));

  const course = await getPublishedCourseBySlug(item.course.slug);
  const owned = course ? await ownsCourse(user.id, course.slug) : false;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 lg:pb-16">
      <Link
        href={routes.accountHistory}
        className="mt-5 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground sm:min-h-0"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Kembali ke riwayat
      </Link>

      <h1 className="mt-3 text-3xl sm:text-4xl font-bold leading-tight">Bayar ulang</h1>

      <section
        aria-label="Pesanan sebelumnya"
        className="mt-4 flex flex-col gap-2 rounded-2xl bg-muted/50 p-4 text-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={item.status} />
          <span className="text-xs text-muted-foreground">
            No. pesanan {item.orderId.slice(0, 8).toUpperCase()}
          </span>
        </div>
        <p className="font-semibold text-balance">{item.course.title}</p>
        <p className="text-muted-foreground">
          {WHY[item.status]} Pesanan ini ({formatRupiah(item.total)} lewat{" "}
          {item.methodLabel}, {dateTime.format(new Date(item.createdAt))}) tetap
          tercatat di riwayat dan tidak ditagih.
        </p>
      </section>

      {!course ? (
        <Notice
          title="Kelas ini sudah tidak tersedia"
          text="Kelas ini sudah tidak dijual lagi, jadi pesanannya tidak bisa dibayar ulang."
          href={routes.catalog}
          action="Cari kelas lain"
        />
      ) : owned ? (
        <Notice
          title="Kamu sudah memiliki kelas ini"
          text="Pembayaran lain untuk kelas ini sudah berhasil, jadi tidak perlu bayar lagi."
          href={routes.learn(course.slug)}
          action="Buka kelas"
        />
      ) : checkoutClosed(course.price) ? (
        <div className="mt-6">
          <PaymentsClosedNotice />
        </div>
      ) : (
        <>
          <p className="mt-6 flex gap-2 text-sm text-muted-foreground">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            Metode sebelumnya sudah dipilih. Kamu bisa menggantinya; total
            dihitung dari harga kelas saat ini.
          </p>
          <PaymentMethodPicker
            quote={buildCheckoutQuote(course)}
            initialMethodId={item.methodId}
            action={retryPayment}
            retryOrderId={item.orderId}
          />
        </>
      )}
    </main>
  );
}

function Notice({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text: string;
  href: string;
  action: string;
}) {
  return (
    <section className="mt-6 flex flex-col items-start gap-3 rounded-2xl p-5 border-2 border-foreground/15 bg-card">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{text}</p>
      <Link
        href={href}
        className={cn(buttonVariants(), "h-11 w-full sm:h-9 sm:w-auto")}
      >
        <BookOpen aria-hidden />
        {action}
      </Link>
    </section>
  );
}
