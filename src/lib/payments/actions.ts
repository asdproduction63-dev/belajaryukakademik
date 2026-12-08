"use server";

import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

import {
  createOrder,
  expireOrder,
  getOrder,
  markOrderPaid,
  retryOrder,
} from "./orders";
import type { OrderStatus } from "./types";

export type StartPaymentState = { error: string | null };

const START_ERRORS = {
  method_invalid: "Pilih metode pembayaran dulu.",
  course_not_found: "Kelas ini sudah tidak tersedia.",
} as const;

/**
 * Creates the order for the chosen method and opens its payment instructions.
 * Price and fee come from the server, never from the form.
 */
export async function startPayment(
  _prev: StartPaymentState,
  formData: FormData,
): Promise<StartPaymentState> {
  const slug = String(formData.get("slug") ?? "");
  const methodId = String(formData.get("method") ?? "");

  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.checkoutPayment(slug)));

  if (!/^[a-z0-9-]{1,120}$/.test(slug)) {
    return { error: START_ERRORS.course_not_found };
  }
  const result = await createOrder({
    userId: user.id,
    courseSlug: slug,
    methodId,
    now: Date.now(),
  });
  if (!result.ok) {
    if (result.reason === "already_owned") redirect(routes.myCourses);
    return { error: START_ERRORS[result.reason] };
  }
  redirect(routes.payment(result.order.id));
}

const RETRY_ERRORS = {
  ...START_ERRORS,
  order_not_found: "Pesanan ini tidak ditemukan.",
} as const;

/**
 * The re-payment page's form: a new order for the course of an expired or
 * failed order, with the method chosen there. Same rules as
 * POST /api/orders/:orderId/retry.
 */
export async function retryPayment(
  _prev: StartPaymentState,
  formData: FormData,
): Promise<StartPaymentState> {
  const orderId = String(formData.get("orderId") ?? "");
  const methodId = String(formData.get("method") ?? "");

  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.paymentRetry(orderId)));
  if (!/^[0-9a-f-]{36}$/.test(orderId)) return { error: RETRY_ERRORS.order_not_found };

  const result = await retryOrder(orderId, user.id, Date.now(), methodId);
  if (!result.ok) {
    switch (result.reason) {
      case "already_owned":
        redirect(routes.myCourses);
      case "still_payable":
        redirect(routes.payment(orderId));
      case "already_paid":
        redirect(routes.paymentStatus(orderId));
      default:
        return { error: RETRY_ERRORS[result.reason] };
    }
  }
  redirect(routes.payment(result.order.id));
}

/** Read by the status page while it waits; null when the order is not the user's. */
export async function checkOrderStatus(
  orderId: string,
): Promise<OrderStatus | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return (await getOrder(orderId, user.id, Date.now()))?.status ?? null;
}

/**
 * Test mode only: play the payment provider's part. "paid" does what the webhook
 * will do (order paid, course opened); "expired" ends the payment window now.
 */
export async function simulatePayment(
  orderId: string,
  outcome: "paid" | "expired",
): Promise<OrderStatus | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const now = Date.now();
  const order =
    outcome === "paid"
      ? await markOrderPaid(orderId, user.id, now)
      : await expireOrder(orderId, user.id, now);
  return order?.status ?? null;
}
