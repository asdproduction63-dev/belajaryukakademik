import { BookOpen, ShieldCheck } from "lucide-react";
import { LevelBadge } from "@/components/course/level-badge";
import Link from "next/link";

import { CourseThumbnail } from "@/components/course/course-thumbnail";
import { PriceTag } from "@/components/course/price-tag";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { SessionUser } from "@/lib/auth/session";
import type { CheckoutQuote } from "@/lib/checkout/quote";
import type { Course } from "@/lib/courses/types";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The course being bought, and whose account gets access. */
export function OrderItem({
  course,
  user,
}: {
  course: Course;
  user: SessionUser;
}) {
  return (
    <section aria-labelledby="order-heading" className="flex flex-col gap-4">
      <h2 id="order-heading" className="text-lg font-semibold">
        Ringkasan pesanan
      </h2>
      <div className="flex gap-4 rounded-2xl bg-card p-4 border-2 border-foreground/10">
        <CourseThumbnail
          course={course}
          className="aspect-square w-20 shrink-0 self-start rounded-lg sm:w-28 [&>svg]:size-8"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            <LevelBadge level={course.level} />
            <Badge variant="secondary">{course.subject}</Badge>
          </div>
          <p className="font-semibold text-balance">{course.title}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <BookOpen aria-hidden className="size-4" />
            {course.lessonCount} pertemuan · akses penuh
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-muted/60 px-4 py-3 text-sm">
        <p className="min-w-0">
          <span className="text-muted-foreground">
            Kelas akan terbuka di akun{" "}
          </span>
          <span className="font-medium [overflow-wrap:anywhere]">
            {user.email}
          </span>
        </p>
        <Link
          href={routes.signInThen(routes.checkout(course.slug))}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Ganti akun
        </Link>
      </div>
    </section>
  );
}

function Row({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", className)}>
      <dt>{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  );
}

/** Price breakdown and the step to payment. Amounts come from the server quote. */
export function PriceSummary({
  quote,
  className,
}: {
  quote: CheckoutQuote;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl bg-card p-5 border-2 border-foreground/10",
        className,
      )}
    >
      <h2 className="font-semibold">Rincian harga</h2>
      <dl className="flex flex-col gap-2 text-sm">
        <Row label="Harga kelas">{formatRupiah(quote.amount)}</Row>
        <Row label="Biaya layanan" className="text-muted-foreground">
          {formatRupiah(quote.fee)}
        </Row>
        <Row
          label="Total"
          className="mt-1 border-t pt-3 text-base font-semibold"
        >
          <PriceTag amount={quote.total} className="text-xl" />
        </Row>
      </dl>
      <p className="text-xs text-muted-foreground">
        Jika metode pembayaran yang kamu pilih punya biaya, besarnya ditampilkan
        sebelum kamu membayar.
      </p>
      {/* Phones use the bottom bar's button instead. */}
      <ContinueButton quote={quote} className="max-lg:hidden" />
      <p className="flex gap-2 text-xs text-muted-foreground">
        <ShieldCheck aria-hidden className="size-4 shrink-0 text-primary" />
        Kelas terbuka otomatis setelah pembayaran berhasil. Data kartu tidak
        disimpan di BelajarYuk Akademik.
      </p>
    </div>
  );
}

function ContinueButton({
  quote,
  className,
}: {
  quote: CheckoutQuote;
  className?: string;
}) {
  return (
    <Link
      href={routes.checkoutPayment(quote.course.slug)}
      className={buttonVariants({
        size: "lg",
        className: cn("h-11 w-full text-base", className),
      })}
    >
      {quote.total === 0 ? "Ikuti Kelas" : "Lanjut ke Pembayaran"}
    </Link>
  );
}

/** Phones: total and the continue button stay in reach below the summary. */
export function MobileCheckoutBar({ quote }: { quote: CheckoutQuote }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-paper px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-4">
        <div className="shrink-0">
          <p className="text-xs text-muted-foreground">Total</p>
          <PriceTag amount={quote.total} className="text-lg" />
        </div>
        <ContinueButton
          quote={quote}
          className="w-auto min-w-0 flex-1 px-4 text-sm sm:ml-auto sm:flex-none sm:px-6 sm:text-base"
        />
      </div>
    </div>
  );
}
