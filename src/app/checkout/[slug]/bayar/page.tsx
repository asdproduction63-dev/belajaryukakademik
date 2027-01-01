import { ArrowLeft } from "lucide-react";
import { Swoosh } from "@/components/brand/swoosh";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { PaymentMethodPicker } from "@/components/checkout/payment-method-picker";
import { getSessionUser } from "@/lib/auth/session";
import { buildCheckoutQuote } from "@/lib/checkout/quote";
import { getPublishedCourseBySlug } from "@/lib/courses/queries";
import { checkoutClosed } from "@/lib/payments/availability";
import { ownsCourse } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Pilih metode pembayaran",
  robots: { index: false },
};

/** Checkout step 2: payment method (PRD user flow step 6). */
export default async function PaymentMethodPage({
  params,
}: PageProps<"/checkout/[slug]/bayar">) {
  const { slug } = await params;
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.checkoutPayment(slug)));

  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();
  // Already owned: nothing to buy, go straight to it.
  if (await ownsCourse(user.id, course.slug)) redirect(routes.myCourses);
  // The summary page explains why paid classes cannot be bought yet.
  if (checkoutClosed(course.price)) redirect(routes.checkout(course.slug));

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 lg:pb-16">
      <Link
        href={routes.checkout(course.slug)}
        className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke ringkasan
      </Link>

      <header className="mt-4 flex flex-col gap-3">
        <CheckoutSteps current={1} />
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
          Pilih cara <Swoosh>bayar</Swoosh>
        </h1>
      </header>

      <PaymentMethodPicker quote={buildCheckoutQuote(course)} />
    </main>
  );
}
