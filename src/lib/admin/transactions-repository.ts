import "server-only";

import { and, asc, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { courses, enrollments, orders, payments, users } from "@/db/schema";
import type { HistoryStatus } from "@/lib/account/history";
import { findPaymentMethod } from "@/lib/checkout/payment-methods";

import {
  TRANSACTIONS_PAGE_SIZE,
  type AdminTransaction,
  type AdminTransactionDetail,
  type TransactionEvent,
  type TransactionList,
  type TransactionListQuery,
} from "./transactions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** LIKE escape character; "!" avoids backslash escaping in both JS and SQL. */
const LIKE_ESCAPE = "!";
const likePattern = (text: string) => `%${text.replace(/[!%_]/g, (ch) => LIKE_ESCAPE + ch)}%`;

/** The status as shown: a pending order past its deadline is expired, even before the expiry job runs. */
function effectiveStatus(now: Date): SQL<HistoryStatus> {
  return sql<HistoryStatus>`case when ${orders.status} = 'pending' and ${orders.expiresAt} <= ${now} then 'expired' else ${orders.status} end`;
}

function searchCondition(q: string): SQL | undefined {
  if (!q) return undefined;
  const pattern = likePattern(q);
  const like = (column: SQL) => sql`${column} ilike ${pattern} escape ${LIKE_ESCAPE}`;
  return or(
    like(sql`${users.name}`),
    like(sql`${users.email}`),
    like(sql`${courses.title}`),
    // Order numbers: the short form on screen is the first 8 characters, in capitals.
    like(sql`${orders.id}::text`),
  );
}

const columns = (now: Date) => ({
  orderId: orders.id,
  status: effectiveStatus(now),
  amount: orders.amount,
  fee: orders.fee,
  total: orders.total,
  createdAt: orders.createdAt,
  expiresAt: orders.expiresAt,
  paidAt: orders.paidAt,
  buyer: { id: users.id, name: users.name, email: users.email },
  course: { id: courses.id, title: courses.title },
});

type Row = {
  orderId: string;
  status: HistoryStatus;
  amount: number;
  fee: number;
  total: number;
  createdAt: Date;
  expiresAt: Date;
  paidAt: Date | null;
  buyer: { id: string; name: string; email: string };
  course: { id: string; title: string };
};

type PaymentInfo = { orderId: string; channel: string; providerRef: string | null; status: HistoryStatus; createdAt: Date };

async function paymentsOf(orderIds: string[]): Promise<PaymentInfo[]> {
  if (orderIds.length === 0) return [];
  return db
    .select({
      orderId: payments.orderId,
      channel: payments.channel,
      providerRef: payments.providerRef,
      status: payments.status,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .where(inArray(payments.orderId, orderIds))
    .orderBy(asc(payments.createdAt));
}

const methodOf = (channel: string | undefined) => ({
  id: channel ?? "",
  label: (channel && findPaymentMethod(channel)?.label) || "Metode tidak diketahui",
});

function toTransaction(row: Row, latest: PaymentInfo | undefined): AdminTransaction {
  return {
    orderId: row.orderId,
    status: row.status,
    buyer: row.buyer,
    course: row.course,
    method: methodOf(latest?.channel),
    amount: row.amount,
    fee: row.fee,
    total: row.total,
    providerRef: latest?.providerRef ?? null,
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    paidAt: row.paidAt?.toISOString() ?? null,
  };
}

/**
 * Orders for the admin list (PRD feature 15), newest first: searched by buyer,
 * email, course or order number, filtered by status, a page at a time, with
 * the count per status and the Rupiah paid among the matching orders.
 */
export async function listTransactions(
  query: TransactionListQuery,
  nowMs = Date.now(),
): Promise<TransactionList> {
  const now = new Date(nowMs);
  const status = effectiveStatus(now);
  const search = searchCondition(query.q);
  const where = and(search, query.status ? sql`${status} = ${query.status}` : undefined);

  const [grouped, rows] = await Promise.all([
    db
      .select({ status, n: sql<number>`count(*)::int`, paid: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} = 'paid'), 0)::int` })
      .from(orders)
      .innerJoin(users, eq(users.id, orders.userId))
      .innerJoin(courses, eq(courses.id, orders.courseId))
      .where(search)
      // By position: the CASE repeated would carry its own parameter and not match.
      .groupBy(sql`1`),
    db
      .select(columns(now))
      .from(orders)
      .innerJoin(users, eq(users.id, orders.userId))
      .innerJoin(courses, eq(courses.id, orders.courseId))
      .where(where)
      .orderBy(desc(orders.createdAt), desc(orders.id))
      .limit(TRANSACTIONS_PAGE_SIZE)
      .offset((query.page - 1) * TRANSACTIONS_PAGE_SIZE),
  ]);

  const counts = { all: 0, pending: 0, paid: 0, expired: 0, failed: 0 };
  let paidAll = 0;
  for (const group of grouped) {
    counts[group.status] = group.n;
    counts.all += group.n;
    paidAll += group.paid;
  }
  const total = query.status ? counts[query.status] : counts.all;
  const paidTotal = !query.status || query.status === "paid" ? paidAll : 0;

  const latest = new Map<string, PaymentInfo>();
  for (const payment of await paymentsOf(rows.map((row) => row.orderId))) {
    latest.set(payment.orderId, payment); // ascending, so the last one wins
  }

  return {
    items: rows.map((row) => toTransaction(row, latest.get(row.orderId))),
    counts,
    total,
    paidTotal,
    page: query.page,
    pageCount: Math.max(1, Math.ceil(total / TRANSACTIONS_PAGE_SIZE)),
  };
}

/** One order with what happened to it, or null for an unknown id. */
export async function findTransaction(
  orderId: string,
  nowMs = Date.now(),
): Promise<AdminTransactionDetail | null> {
  if (!UUID.test(orderId)) return null;
  const [row] = await db
    .select(columns(new Date(nowMs)))
    .from(orders)
    .innerJoin(users, eq(users.id, orders.userId))
    .innerJoin(courses, eq(courses.id, orders.courseId))
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!row) return null;

  const [attempts, [enrollment]] = await Promise.all([
    paymentsOf([orderId]),
    db
      .select({ at: enrollments.enrolledAt })
      .from(enrollments)
      .where(eq(enrollments.orderId, orderId))
      .limit(1),
  ]);
  return { ...toTransaction(row, attempts.at(-1)), events: timeline(row, attempts, enrollment?.at ?? null) };
}

const iso = (date: Date | null) => date?.toISOString() ?? null;

/** The order's history from its own rows: payment attempts, payment, access. */
function timeline(row: Row, attempts: PaymentInfo[], enrolledAt: Date | null): TransactionEvent[] {
  const events: TransactionEvent[] = [];
  const first = attempts[0];
  events.push({
    at: iso(row.createdAt),
    label: first
      ? `Pesanan dibuat, menunggu pembayaran ${methodOf(first.channel).label}`
      : "Pesanan dibuat",
  });
  for (const attempt of attempts) {
    if (attempt !== first) {
      events.push({ at: iso(attempt.createdAt), label: `Pembayaran diulang dengan ${methodOf(attempt.channel).label}` });
    }
    // The provider's refusal time is not stored; the attempt still shows it happened.
    if (attempt.status === "failed") {
      events.push({ at: null, label: `Pembayaran ${methodOf(attempt.channel).label} ditolak penyedia pembayaran` });
    }
  }
  if (row.paidAt) {
    events.push({ at: iso(row.paidAt), label: row.total === 0 ? "Pesanan gratis dikonfirmasi" : "Penyedia pembayaran mengonfirmasi pembayaran" });
  }
  if (enrolledAt) events.push({ at: iso(enrolledAt), label: "Akses kelas dibuka untuk pembeli" });
  if (row.status === "expired") events.push({ at: iso(row.expiresAt), label: "Batas waktu pembayaran habis" });
  return events;
}
