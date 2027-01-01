import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { OrderDetailCard } from "@/components/checkout/order-detail-card";
import { PaymentStatusView } from "@/components/checkout/payment-status-view";
import { getSessionUser } from "@/lib/auth/session";
import { checkoutClosed } from "@/lib/payments/availability";
import { loadOrder } from "@/lib/payments/load-order";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Status pembayaran",
  robots: { index: false },
};

/**
 * Payment status: waiting, paid, or expired, updated without reloading (PRD feature 9).
 */
export default async function PaymentStatusPage({
  params,
}: PageProps<"/pembayaran/[orderId]/status">) {
  const { orderId } = await params;
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.paymentStatus(orderId)));

  const { order, now } = await loadOrder(orderId, user.id);
  if (!order) notFound();
  // Nothing to wait for while payments are closed; that page says so.
  if (order.status === "pending" && checkoutClosed(order.total)) {
    redirect(routes.payment(order.id));
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16">
      <Link
        href={routes.course(order.course.slug)}
        className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke detail kelas
      </Link>
      <PaymentStatusView
        order={order}
        renderedAt={now}
        aside={<OrderDetailCard order={order} />}
      />
    </main>
  );
}
