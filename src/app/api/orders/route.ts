import { listHistory } from "@/lib/account/history-repository";
import { getSessionUser } from "@/lib/auth/session";
import { createOrderRequestSchema } from "@/lib/checkout/quote";
import { readJsonBody } from "@/lib/http";
import { PAYMENTS_CLOSED_MESSAGE } from "@/lib/payments/availability";
import { createOrder } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

/**
 * GET /api/orders — the signed-in user's purchase history (PRD feature 10),
 * newest first, with a summary of what was paid. 401 when signed out.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk dulu untuk melihat riwayat transaksi",
        signInUrl: routes.signInThen(routes.accountHistory),
      },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const items = await listHistory(user.id, Date.now());
  const paid = items.filter((item) => item.status === "paid");
  return Response.json(
    {
      items,
      summary: {
        count: items.length,
        paid: paid.length,
        spent: paid.reduce((sum, item) => sum + item.total, 0),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * POST /api/orders  { "slug": "<course-slug>", "method": "<method-id>" }
 * Signed-in only. Creates a pending order and its payment, priced on the server,
 * and returns it with the payment instructions.
 * 201 new order; 200 when an unexpired order for the same course and method is reused.
 */
export async function POST(request: Request) {
  const body = await readJsonBody(request, createOrderRequestSchema);
  if ("response" in body) return body.response;
  const { slug, method } = body.data;

  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk atau daftar dulu untuk membeli kelas",
        signInUrl: routes.signInThen(routes.checkoutPayment(slug)),
      },
      { status: 401 },
    );
  }

  const result = await createOrder({
    userId: user.id,
    courseSlug: slug,
    methodId: method,
    now: Date.now(),
  });

  if (!result.ok) {
    switch (result.reason) {
      case "method_invalid":
        return Response.json(
          { error: "Metode pembayaran tidak dikenal" },
          { status: 400 },
        );
      case "course_not_found":
        return Response.json(
          { error: "Kelas tidak ditemukan" },
          { status: 404 },
        );
      case "payments_closed":
        return Response.json({ error: PAYMENTS_CLOSED_MESSAGE }, { status: 503 });
      case "already_owned":
        return Response.json(
          {
            error: "Kamu sudah memiliki kelas ini",
            myCoursesUrl: routes.myCourses,
          },
          { status: 409 },
        );
    }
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
