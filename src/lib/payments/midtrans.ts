import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import type { ProviderNotification } from "./orders";

/** Fields of a Midtrans HTTP notification that we read; the rest is ignored. */
export const midtransNotificationSchema = z.object({
  order_id: z.string().min(1).max(64),
  status_code: z.string().min(1).max(8),
  gross_amount: z.string().regex(/^\d+(\.\d{1,2})?$/),
  signature_key: z.string().regex(/^[0-9a-f]{128}$/i),
  transaction_status: z.string(),
  transaction_id: z.string().max(128).optional(),
  fraud_status: z.string().optional(),
});

export type MidtransNotification = z.infer<typeof midtransNotificationSchema>;

/**
 * Midtrans signs each notification as
 * SHA-512(order_id + status_code + gross_amount + server key), in hex.
 */
export function verifyMidtransSignature(
  notification: MidtransNotification,
  serverKey: string,
): boolean {
  const expected = createHash("sha512")
    .update(
      notification.order_id +
        notification.status_code +
        notification.gross_amount +
        serverKey,
    )
    .digest();
  const given = Buffer.from(notification.signature_key, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Midtrans transaction_status in our terms. Card "capture" counts as paid only
 * when the fraud check accepted it; "challenge" waits for a later notification.
 * Refunds and chargebacks return null: they are handled by hand for now.
 */
export function toProviderNotification(
  notification: MidtransNotification,
): ProviderNotification | null {
  const outcome = (() => {
    switch (notification.transaction_status) {
      case "settlement":
        return "paid";
      case "capture":
        if (notification.fraud_status === "accept") return "paid";
        if (notification.fraud_status === "deny") return "failed";
        return "pending";
      case "pending":
        return "pending";
      case "expire":
        return "expired";
      case "deny":
      case "cancel":
      case "failure":
        return "failed";
      default:
        return null;
    }
  })();
  if (!outcome) return null;
  return {
    orderId: notification.order_id,
    providerRef: notification.transaction_id ?? null,
    outcome,
    amount: Math.round(Number(notification.gross_amount)),
  };
}
