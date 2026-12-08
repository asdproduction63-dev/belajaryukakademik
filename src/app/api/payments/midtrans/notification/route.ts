import { readJsonBody } from "@/lib/http";
import {
  midtransNotificationSchema,
  toProviderNotification,
  verifyMidtransSignature,
} from "@/lib/payments/midtrans";
import { applyProviderNotification } from "@/lib/payments/orders";

/**
 * POST /api/payments/midtrans/notification — Midtrans payment notification
 * (webhook). Set this URL as "Payment Notification URL" in the Midtrans dashboard.
 * Trusted only with a valid signature_key (MIDTRANS_SERVER_KEY). A paid order
 * opens the course right away. Midtrans resends on any non-2xx answer, so
 * notifications that can never apply (unknown order, refunds) still get a 200.
 */
export async function POST(request: Request) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return Response.json(
      { error: "MIDTRANS_SERVER_KEY belum diatur" },
      { status: 503 },
    );
  }

  const body = await readJsonBody(request, midtransNotificationSchema);
  if ("response" in body) return body.response;
  const notification = body.data;

  if (!verifyMidtransSignature(notification, serverKey)) {
    return Response.json({ error: "Tanda tangan tidak valid" }, { status: 401 });
  }

  const mapped = toProviderNotification(notification);
  if (!mapped) {
    console.warn(
      `[midtrans] ${notification.order_id}: status ${notification.transaction_status} tidak diproses otomatis`,
    );
    return Response.json({ ok: true, ignored: notification.transaction_status });
  }

  const result = await applyProviderNotification(mapped, Date.now());
  if (!result.applied && result.reason === "amount_mismatch") {
    console.error(
      `[midtrans] ${notification.order_id}: nominal ${notification.gross_amount} tidak cocok dengan pesanan`,
    );
    return Response.json({ error: "Nominal tidak cocok" }, { status: 400 });
  }
  return Response.json({ ok: true, ...result });
}
