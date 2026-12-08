"use client";

import { CreditCard, Landmark, QrCode, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";

import { PriceTag } from "@/components/course/price-tag";
import { Button } from "@/components/ui/button";
import type { CheckoutQuote } from "@/lib/checkout/quote";
import {
  describeFee,
  findPaymentMethod,
  PAYMENT_GROUPS,
  PAYMENT_METHODS,
  paymentFee,
  type PaymentGroup,
} from "@/lib/checkout/payment-methods";
import { formatRupiah } from "@/lib/format";
import { routes } from "@/lib/routes";
import { startPayment, type StartPaymentState } from "@/lib/payments/actions";
import { cn } from "@/lib/utils";

const GROUP_ICON: Record<PaymentGroup, typeof QrCode> = {
  qris: QrCode,
  va: Landmark,
  card: CreditCard,
};

/**
 * Checkout step 2: choose QRIS, a bank virtual account, or card. The fee of the
 * chosen method is added to the total before anything is paid.
 */
export function PaymentMethodPicker({
  quote,
  initialMethodId,
  action = startPayment,
  retryOrderId,
}: {
  quote: CheckoutQuote;
  /** Preselected method, e.g. the one of the order being paid again. */
  initialMethodId?: string;
  /** Server action that creates the order; checkout by default. */
  action?: (prev: StartPaymentState, formData: FormData) => Promise<StartPaymentState>;
  /** Paying again for this expired or failed order (with retryPayment). */
  retryOrderId?: string;
}) {
  const [methodId, setMethodId] = useState<string | null>(
    initialMethodId && findPaymentMethod(initialMethodId) ? initialMethodId : null,
  );
  const method = methodId ? findPaymentMethod(methodId) : undefined;
  const fee = method ? paymentFee(method, quote.amount) : 0;
  const total = quote.amount + fee;
  // Creates the order on the server and redirects to its instructions.
  const [state, formAction, pending] = useActionState(action, {
    error: null,
  });

  return (
    <form action={formAction}>
      <input type="hidden" name="slug" value={quote.course.slug} />
      {retryOrderId && (
        <input type="hidden" name="orderId" value={retryOrderId} />
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="flex flex-col gap-6">
          {PAYMENT_GROUPS.map((group) => {
            const Icon = GROUP_ICON[group.id];
            return (
              <fieldset key={group.id} className="flex flex-col gap-2">
                <legend className="mb-2 flex items-center gap-2 font-semibold">
                  <Icon aria-hidden className="size-5 text-primary" />
                  {group.label}
                </legend>
                {PAYMENT_METHODS.filter((item) => item.group === group.id).map(
                  (item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl bg-card px-4 py-3 border-2 border-foreground/10 transition-colors hover:bg-muted/50 has-checked:bg-primary/5 has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-ring"
                    >
                      <input
                        type="radio"
                        name="method"
                        value={item.id}
                        checked={methodId === item.id}
                        onChange={() => setMethodId(item.id)}
                        className="size-4 shrink-0 accent-primary"
                      />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-sm font-medium">
                          {item.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {item.hint}
                        </span>
                        {/* Phones: fee under the hint, so names keep the full width. */}
                        <span className="text-xs font-medium sm:hidden">
                          {describeFee(item)}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs text-muted-foreground max-sm:hidden">
                        {describeFee(item)}
                      </span>
                    </label>
                  ),
                )}
              </fieldset>
            );
          })}
        </div>

        <aside className="lg:sticky lg:top-20">
          <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 border-2 border-foreground/10">
            <h2 className="font-semibold">Rincian pembayaran</h2>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="min-w-0">{quote.course.title}</dt>
                <dd className="shrink-0 tabular-nums">
                  {formatRupiah(quote.amount)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 text-muted-foreground">
                <dt>Biaya {method ? method.label : "metode pembayaran"}</dt>
                <dd className="shrink-0 tabular-nums">
                  {method ? formatRupiah(fee) : "Pilih metode"}
                </dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-4 border-t pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>
                  <PriceTag amount={total} className="text-xl" />
                </dd>
              </div>
            </dl>
            <p aria-live="polite" className="text-xs text-muted-foreground">
              {method
                ? "Total sudah termasuk biaya metode pembayaran."
                : "Pilih metode pembayaran untuk melihat total akhir."}
            </p>
            {state.error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {state.error}
              </p>
            )}
            <PayButton
              total={total}
              ready={Boolean(method)}
              pending={pending}
              className="max-lg:hidden"
            />
            <p className="flex gap-2 text-xs text-muted-foreground">
              <ShieldCheck
                aria-hidden
                className="size-4 shrink-0 text-primary"
              />
              Status pembayaran diperbarui otomatis. Kelas langsung terbuka
              setelah pembayaran berhasil.
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Dengan membayar, kamu menyetujui{" "}
              <Link href={routes.terms} target="_blank" className="font-semibold text-primary underline underline-offset-4">
                Syarat & Ketentuan
              </Link>
              , termasuk aturan pengembalian dana.
            </p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-paper px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-4">
          <div className="shrink-0">
            <p className="text-xs text-muted-foreground">Total</p>
            <PriceTag amount={total} className="text-lg" />
          </div>
          <PayButton
            total={total}
            ready={Boolean(method)}
            pending={pending}
            className="w-auto min-w-0 flex-1 px-4 text-sm sm:ml-auto sm:flex-none sm:px-6 sm:text-base"
          />
        </div>
      </div>
    </form>
  );
}

/** Submits the form: disabled until a method is chosen and while the order is created. */
function PayButton({
  total,
  ready,
  pending,
  className,
}: {
  total: number;
  ready: boolean;
  pending: boolean;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={!ready || pending}
      className={cn("h-11 w-full text-base", className)}
    >
      {pending
        ? "Membuat pesanan…"
        : ready
          ? `Bayar ${formatRupiah(total)}`
          : "Pilih metode dulu"}
    </Button>
  );
}
