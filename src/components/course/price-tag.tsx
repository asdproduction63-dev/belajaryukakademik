import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Price in Rupiah; a zero price reads "Gratis" instead of "Rp 0". `label`
 * puts it on the kunyit tag, the single accent of the palette: a clear price
 * is the promise of the product (DESIGN.md).
 */
export function PriceTag({
  amount,
  className,
  label = false,
}: {
  amount: number;
  className?: string;
  label?: boolean;
}) {
  return (
    <span
      className={cn(
        "font-bold tabular-nums",
        label &&
          "inline-block -rotate-1 rounded-md bg-kunyit px-2 py-0.5 font-display text-kunyit-foreground",
        className,
      )}
    >
      {amount === 0 ? "Gratis" : formatRupiah(amount)}
    </span>
  );
}
