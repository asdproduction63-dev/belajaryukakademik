import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const STEPS = ["Ringkasan", "Pembayaran", "Selesai"] as const;

/** Where the buyer is in checkout; `current` is 0-based. */
export function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol
      aria-label="Langkah pembelian"
      className="flex items-center gap-2 text-sm"
    >
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            className="flex items-center gap-2"
            aria-current={active ? "step" : undefined}
          >
            {index > 0 && (
              <span aria-hidden className="h-px w-4 bg-border sm:w-8" />
            )}
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                done || active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {done ? <Check aria-hidden className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                active ? "font-medium" : "text-muted-foreground",
                !active && "max-sm:sr-only",
              )}
            >
              {label}
              {done && <span className="sr-only"> (selesai)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
