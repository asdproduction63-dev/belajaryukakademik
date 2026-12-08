import { getSessionUser } from "@/lib/auth/session";
import { getOrder } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

/**
 * GET /api/orders/:orderId — the signed-in user's order with its payment
 * instructions (VA number, QR string or card page) and deadline. A pending order
 * past its deadline is returned as expired. Other users' orders are a 404.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/orders/[orderId]">,
) {
  const { orderId } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk dulu untuk melihat pesanan",
        signInUrl: routes.signInThen(routes.payment(orderId)),
      },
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

  return Response.json(
    {
      order: {
        ...order,
        // Only a pending order is still payable; the rest never shows instructions.
        instructions: order.status === "pending" ? order.instructions : null,
        secondsLeft:
          order.status === "pending"
            ? Math.max(
                0,
                Math.floor((Date.parse(order.expiresAt) - now) / 1000),
              )
            : 0,
      },
      paymentUrl: routes.payment(order.id),
      statusUrl: routes.paymentStatus(order.id),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
