import {
  describeFee,
  PAYMENT_GROUPS,
  PAYMENT_METHODS,
  paymentFee,
} from "@/lib/checkout/payment-methods";
import { findPublishedCourseBySlug } from "@/lib/courses/repository";
import { PAYMENT_WINDOW_MINUTES } from "@/lib/payments/types";

/**
 * GET /api/payment-methods[?course=<slug>] — public list of payment methods, grouped
 * as on the checkout page, with each method's fee rule and payment window.
 * With `course`, each method also carries the fee and total for that course, priced
 * from the database; an unknown or draft course is a 404.
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("course");
  let price: number | null = null;
  if (slug !== null) {
    const course = /^[a-z0-9-]{1,120}$/.test(slug)
      ? await findPublishedCourseBySlug(slug)
      : null;
    if (!course) {
      return Response.json(
        { error: "Kelas tidak ditemukan" },
        { status: 404 },
      );
    }
    price = course.price;
  }

  const groups = PAYMENT_GROUPS.map((group) => ({
    ...group,
    windowMinutes: PAYMENT_WINDOW_MINUTES[group.id],
    methods: PAYMENT_METHODS.filter((method) => method.group === group.id).map(
      (method) => {
        const fee = price === null ? null : paymentFee(method, price);
        return {
          id: method.id,
          label: method.label,
          hint: method.hint,
          feeRule: method.fee,
          feeLabel: describeFee(method),
          ...(price !== null && fee !== null && { fee, total: price + fee }),
        };
      },
    ),
  }));

  return Response.json({ currency: "IDR", amount: price, groups });
}
