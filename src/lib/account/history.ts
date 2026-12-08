import type { Level, Subject } from "@/lib/courses/types";

/** Every state an order can be in (orders.status in the database). */
export type HistoryStatus = "pending" | "paid" | "expired" | "failed";

/** One purchase in the history, as GET /api/orders returns it (see history-repository). */
export type HistoryItem = {
  orderId: string;
  status: HistoryStatus;
  course: { slug: string; title: string; level: Level; subject: Subject };
  /** Payment method id (PAYMENT_METHODS), so a retry can start from it. */
  methodId: string;
  methodLabel: string;
  total: number;
  /** ISO timestamps. */
  createdAt: string;
  paidAt: string | null;
  expiresAt: string;
};

export const STATUS_LABEL: Record<HistoryStatus, string> = {
  pending: "Menunggu pembayaran",
  paid: "Lunas",
  expired: "Kedaluwarsa",
  failed: "Gagal",
};
