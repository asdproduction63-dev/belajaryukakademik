import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Price in Rupiah; a zero price reads "Gratis" instead of "Rp 0". */
export function PriceTag({
  amount,
  className,
}: {
  amount: number;
  className?: string;
}) {
  return (
    <span className={cn("font-bold tabular-nums", className)}>
      {amount === 0 ? "Gratis" : formatRupiah(amount)}
    </span>
  );
}
