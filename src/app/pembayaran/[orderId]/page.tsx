import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderDetailCard } from "@/components/checkout/order-detail-card";
import { PaymentInstructions } from "@/components/checkout/payment-instructions";
import { PaymentsClosedNotice } from "@/components/checkout/payments-closed-notice";
import { getSessionUser } from "@/lib/auth/session";
import { checkoutClosed } from "@/lib/payments/availability";
import { loadOrder } from "@/lib/payments/load-order";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Instruksi pembayaran",
  robots: { index: false },
};

/** Payment instructions with the time left to pay (PRD feature 7). */
export default async function PaymentPage({
  params,
}: PageProps<"/pembayaran/[orderId]">) {
  const { orderId } = await params;
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.payment(orderId)));

  const { order, now } = await loadOrder(orderId, user.id);
  if (!order) notFound();
  // Paid already: nothing left to pay, show the outcome.
  if (order.status === "paid") redirect(routes.paymentStatus(order.id));

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16">
      <Link
        href={routes.checkoutPayment(order.course.slug)}
        className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Ganti metode pembayaran
      </Link>

      <header className="mt-4 flex flex-col gap-3">
        <CheckoutSteps current={1} />
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
          Pembayaran pesanan
        </h1>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {checkoutClosed(order.total) ? (
          <PaymentsClosedNotice oldOrder />
        ) : (
          <PaymentInstructions order={order} renderedAt={now} />
        )}
        <aside className="lg:sticky lg:top-20">
          <OrderDetailCard order={order} />
        </aside>
      </div>
    </main>
  );
}
