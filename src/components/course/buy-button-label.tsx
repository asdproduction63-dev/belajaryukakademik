"use client";

import { Loader2 } from "lucide-react";
import { useLinkStatus } from "next/link";

/** Shows progress inside the buy link so slow mobile connections don't invite repeat taps. */
export function BuyButtonLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return pending ? (
    <span className="inline-flex items-center gap-2">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      Memproses…
    </span>
  ) : (
    children
  );
}
