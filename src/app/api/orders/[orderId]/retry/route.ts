import { getSessionUser } from "@/lib/auth/session";
import { retryOrderRequestSchema } from "@/lib/checkout/quote";
import { readJsonBody } from "@/lib/http";
import { PAYMENTS_CLOSED_MESSAGE } from "@/lib/payments/availability";
import { retryOrder } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

const ERRORS = {
  order_not_found: { status: 404, error: "Pesanan tidak ditemukan" },
  still_payable: { status: 409, error: "Pesanan ini masih bisa dibayar" },
  already_paid: { status: 409, error: "Pesanan ini sudah dibayar" },
  already_owned: { status: 409, error: "Kamu sudah memiliki kelas ini" },
  course_not_found: { status: 404, error: "Kelas ini sudah tidak tersedia" },
  method_invalid: { status: 409, error: "Metode pembayaran ini tidak tersedia lagi" },
  payments_closed: { status: 503, error: PAYMENTS_CLOSED_MESSAGE },
} as const;

/**
 * POST /api/orders/:orderId/retry — "coba lagi" for an expired or failed order:
 * a new order for the same course, priced again from the database. Optional
 * JSON body { "method": "<method-id>" } to pay another way; without it the old
 * method is used. 201 with the new order and where to pay it (200 when an open
 * order for the same course and method is reused).
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/orders/[orderId]/retry">,
) {
  const { orderId } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk dulu untuk mencoba lagi",
        signInUrl: routes.signInThen(routes.paymentRetry(orderId)),
      },
      { status: 401 },
    );
  }
  if (!/^[0-9a-f-]{36}$/.test(orderId)) {
    return Response.json(ERRORS.order_not_found, { status: 404 });
  }

  // The body is optional: "coba lagi" with the old method sends none.
  let method: string | undefined;
  if (request.headers.get("content-type")) {
    const body = await readJsonBody(request, retryOrderRequestSchema);
    if ("response" in body) return body.response;
    method = body.data.method;
  }

  const result = await retryOrder(orderId, user.id, Date.now(), method);
  if (!result.ok) {
    const { status, error } = ERRORS[result.reason];
    return Response.json(
      {
        error,
        ...(result.reason === "still_payable" && {
          paymentUrl: routes.payment(orderId),
        }),
        ...(result.reason === "already_owned" && {
          myCoursesUrl: routes.myCourses,
        }),
      },
      { status },
    );
  }
  return Response.json(
    {
      order: result.order,
      paymentUrl: routes.payment(result.order.id),
      statusUrl: routes.paymentStatus(result.order.id),
    },
    { status: result.reused ? 200 : 201 },
  );
}
