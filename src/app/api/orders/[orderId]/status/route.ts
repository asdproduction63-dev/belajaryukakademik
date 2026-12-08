import { getSessionUser } from "@/lib/auth/session";
import { getOrder } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

/**
 * GET /api/orders/:orderId/status — small answer for polling while the buyer pays:
 * status (pending, paid, expired, failed), seconds left to pay, and where to go next.
 * A pending order past its deadline is stored and returned as expired.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/orders/[orderId]/status">,
) {
  const { orderId } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      { error: "Masuk dulu untuk melihat pesanan" },
      { status: 401 },
    );
  }

  const now = Date.now();
  const order = /^[0-9a-f-]{36}$/.test(orderId)
    ? await getOrder(orderId, user.id, now)
    : null;
  if (!order) {
    return Response.json(
      { error: "Pesanan tidak ditemukan" },
      { status: 404 },
    );
  }

  const next = {
    pending: routes.payment(order.id),
    paid: routes.myCoursesAfterPurchase(order.course.slug),
    // Retry (PRD: "coba lagi"): the re-payment page for this order.
    expired: routes.paymentRetry(order.id),
    failed: routes.paymentRetry(order.id),
  }[order.status];

  return Response.json(
    {
      id: order.id,
      status: order.status,
      expiresAt: order.expiresAt,
      secondsLeft:
        order.status === "pending"
          ? Math.max(0, Math.floor((Date.parse(order.expiresAt) - now) / 1000))
          : 0,
      nextUrl: next,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
