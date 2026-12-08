import type { HistoryStatus } from "@/lib/account/history";

export const TRANSACTION_STATUSES = ["pending", "paid", "expired", "failed"] as const;

/** One order as the admin transactions endpoints return it. */
export type AdminTransaction = {
  orderId: string;
  /** A pending order past its deadline reads as expired. */
  status: HistoryStatus;
  buyer: { id: string; name: string; email: string };
  course: { id: string; title: string };
  /** The method of the order's latest payment attempt. */
  method: { id: string; label: string };
  /** Course price, method fee, and what the buyer pays, in Rupiah. */
  amount: number;
  fee: number;
  total: number;
  /** The payment provider's reference, once it knows the order. */
  providerRef: string | null;
  /** ISO timestamps. */
  createdAt: string;
  expiresAt: string;
  paidAt: string | null;
};

/** A step in an order's life; `at` is null when the moment was not recorded. */
export type TransactionEvent = { at: string | null; label: string };

export type AdminTransactionDetail = AdminTransaction & {
  /** Oldest first. */
  events: TransactionEvent[];
};

export type TransactionListQuery = {
  status: HistoryStatus | null;
  /** Buyer name or email, course title, or order number; "" for none. */
  q: string;
  /** 1-based page of PAGE_SIZE orders. */
  page: number;
};

export const TRANSACTIONS_PAGE_SIZE = 50;

export type TransactionList = {
  items: AdminTransaction[];
  /** Orders matching the search, per status (before the status filter). */
  counts: Record<HistoryStatus, number> & { all: number };
  /** Orders matching search and status, and the Rupiah paid among them. */
  total: number;
  paidTotal: number;
  page: number;
  pageCount: number;
};

type ParamReader = { get(name: string): string | null };

/** Reads `?status=&q=&page=`; unknown values fall back to no filter. */
export function parseTransactionQuery(params: ParamReader): TransactionListQuery {
  const status = params.get("status");
  const page = Number.parseInt(params.get("page") ?? "1", 10);
  return {
    status: (TRANSACTION_STATUSES as readonly string[]).includes(status ?? "")
      ? (status as HistoryStatus)
      : null,
    q: (params.get("q") ?? "").trim().slice(0, 80),
    page: Number.isFinite(page) && page >= 1 ? Math.min(page, 10_000) : 1,
  };
}
