"use client";

import { FlaskConical } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { simulatePayment } from "@/lib/payments/actions";
import type { OrderStatus } from "@/lib/payments/types";

/**
 * Test mode while payments are mocked: plays the payment provider's part so the
 * flow can be clicked through. Goes away with the real payment integration.
 */
export function MockPaymentControls({
  orderId,
  onSettled,
}: {
  orderId: string;
  onSettled: (status: OrderStatus | null) => void;
}) {
  const [pending, startTransition] = useTransition();
  const run = (outcome: "paid" | "expired") =>
    startTransition(async () =>
      onSettled(await simulatePayment(orderId, outcome)),
    );

  return (
    <aside
      aria-label="Mode uji pembayaran"
      className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-foreground/20 border-amber-400 bg-amber-50/50 p-4 text-sm dark:bg-amber-950/20"
    >
      <p className="flex items-center gap-2 font-medium">
        <FlaskConical aria-hidden className="size-4 text-amber-600" />
        Mode uji: pembayaran tiruan
      </p>
      <p className="text-xs text-muted-foreground">
        Belum tersambung ke penyedia pembayaran. Tombol ini meniru kabar dari
        penyedia, tanpa uang sungguhan.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={pending} onClick={() => run("paid")}>
          Tandai sudah dibayar
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => run("expired")}
        >
          Buat kedaluwarsa
        </Button>
      </div>
    </aside>
  );
}
