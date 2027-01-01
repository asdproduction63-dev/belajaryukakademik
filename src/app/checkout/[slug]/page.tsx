import { ArrowLeft } from "lucide-react";
import { Swoosh } from "@/components/brand/swoosh";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import {
  MobileCheckoutBar,
  OrderItem,
  PriceSummary,
} from "@/components/checkout/order-summary";
import { PaymentsClosedNotice } from "@/components/checkout/payments-closed-notice";
import { getSessionUser } from "@/lib/auth/session";
import { buildCheckoutQuote } from "@/lib/checkout/quote";
import { getPublishedCourseBySlug } from "@/lib/courses/queries";
import { checkoutClosed } from "@/lib/payments/availability";
import { ownsCourse } from "@/lib/payments/orders";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Ringkasan pesanan",
  robots: { index: false },
};

/** Checkout step 1: order summary before payment (PRD feature 6, user flow step 5). */
export default async function CheckoutPage({
  params,
}: PageProps<"/checkout/[slug]">) {
  const { slug } = await params;
  const user = await getSessionUser();
  // Buying needs an account; come back here after signing in (PRD flow step 4).
  if (!user) redirect(routes.signInThen(routes.checkout(slug)));

  const course = await getPublishedCourseBySlug(slug);
  if (!course) notFound();
  // Already owned: nothing to buy, go straight to it.
  if (await ownsCourse(user.id, course.slug)) redirect(routes.myCourses);
  const quote = buildCheckoutQuote(course);
  const closed = checkoutClosed(course.price);

  return (
    <>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 lg:pb-16">
        <Link
          href={routes.course(course.slug)}
          className="mt-5 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Kembali ke detail kelas
        </Link>

        <header className="mt-4 flex flex-col gap-3">
          <CheckoutSteps current={0} />
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
            Periksa <Swoosh>pesananmu</Swoosh>
          </h1>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <OrderItem course={course} user={user} />
          <aside className="lg:sticky lg:top-20">
            {closed ? <PaymentsClosedNotice /> : <PriceSummary quote={quote} />}
          </aside>
        </div>
      </main>
      {!closed && <MobileCheckoutBar quote={quote} />}
    </>
  );
}
