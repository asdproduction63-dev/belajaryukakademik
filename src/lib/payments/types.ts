import type { PaymentGroup } from "@/lib/checkout/payment-methods";

/** PRD statuses: waiting, paid, expired, and failed (refused by the provider). */
export type OrderStatus = "pending" | "paid" | "expired" | "failed";

/** What the buyer needs to pay, per method family. */
export type PaymentInstructions =
  | { kind: "qris"; qrString: string }
  | { kind: "va"; bank: string; vaNumber: string }
  | { kind: "card"; redirectUrl: string };

export type Order = {
  id: string;
  status: OrderStatus;
  course: { slug: string; title: string };
  method: { id: string; group: PaymentGroup; label: string };
  amount: number;
  fee: number;
  total: number;
  /** ISO timestamps. */
  createdAt: string;
  expiresAt: string;
  instructions: PaymentInstructions;
};

/** How long each method stays payable, in minutes (typical provider defaults). */
export const PAYMENT_WINDOW_MINUTES: Record<PaymentGroup, number> = {
  qris: 15,
  va: 24 * 60,
  card: 60,
};
