import { getSessionUser } from "@/lib/auth/session";
import { findPaymentMethod } from "@/lib/checkout/payment-methods";
import {
  buildCheckoutQuote,
  checkoutRequestSchema,
} from "@/lib/checkout/quote";
import { findPublishedCourseBySlug } from "@/lib/courses/repository";
import { readJsonBody } from "@/lib/http";
import { ownsCourse } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

/**
 * POST /api/checkout  { "slug": "<course-slug>", "method"?: "<method-id>" }
 * Signed-in only. Returns the order summary priced from the database, with the
 * method's fee when one is given. Creates nothing: see POST /api/orders.
 */
export async function POST(request: Request) {
  const body = await readJsonBody(request, checkoutRequestSchema);
  if ("response" in body) return body.response;
  const { slug, method: methodId } = body.data;

  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      {
        error: "Masuk atau daftar dulu untuk membeli kelas",
        signInUrl: routes.signInThen(routes.course(slug)),
        signUpUrl: routes.signUpThen(routes.course(slug)),
      },
      { status: 401 },
    );
  }

  const method = methodId ? findPaymentMethod(methodId) : undefined;
  if (methodId && !method) {
    return Response.json(
      { error: "Metode pembayaran tidak dikenal" },
      { status: 400 },
    );
  }

  const course = await findPublishedCourseBySlug(slug);
  if (!course) {
    return Response.json({ error: "Kelas tidak ditemukan" }, { status: 404 });
  }

  return Response.json({
    checkout: buildCheckoutQuote(course, method),
    owned: await ownsCourse(user.id, course.slug),
    checkoutUrl: routes.checkout(course.slug),
  });
}
