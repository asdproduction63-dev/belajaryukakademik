import { timingSafeEqual } from "node:crypto";

import { expireOverdueOrders } from "@/lib/payments/orders";

/** Constant-time compare, so the secret cannot be guessed from response timing. */
function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * GET /api/cron/expire-orders — marks overdue pending orders expired. Meant for a
 * scheduler (Vercel Cron sends "Authorization: Bearer $CRON_SECRET"). Refuses every
 * call while CRON_SECRET is not set.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json(
      { error: "CRON_SECRET belum diatur" },
      { status: 503 },
    );
  }
  const header = request.headers.get("authorization") ?? "";
  if (!sameSecret(header, `Bearer ${secret}`)) {
    return Response.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const expired = await expireOverdueOrders(Date.now());
  return Response.json(
    { expired },
    { headers: { "Cache-Control": "no-store" } },
  );
}
