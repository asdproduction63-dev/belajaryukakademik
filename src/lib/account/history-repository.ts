import "server-only";

import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { courses, orders, payments } from "@/db/schema";
import { findPaymentMethod } from "@/lib/checkout/payment-methods";
import type { Level, Subject } from "@/lib/courses/types";

import type { HistoryItem, HistoryStatus } from "./history";

type OrderWithCourse = {
  id: string;
  status: HistoryStatus;
  total: number;
  createdAt: Date;
  expiresAt: Date;
  paidAt: Date | null;
  course: { slug: string; title: string; level: string; subject: string };
};

const select = {
  id: orders.id,
  status: orders.status,
  total: orders.total,
  createdAt: orders.createdAt,
  expiresAt: orders.expiresAt,
  paidAt: orders.paidAt,
  course: {
    slug: courses.slug,
    title: courses.title,
    level: courses.level,
    subject: courses.subject,
  },
};

/**
 * The user's orders as the history shows them (PRD feature 10), newest first.
 * A pending order past its deadline reads as expired even before the expiry
 * job has run, so the history never offers to pay what cannot be paid.
 */
export async function listHistory(userId: string, now = Date.now()): Promise<HistoryItem[]> {
  const rows = await db
    .select(select)
    .from(orders)
    .innerJoin(courses, eq(courses.id, orders.courseId))
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
  return withMethods(rows, now);
}

/** One order of the user's history, or null when it is not theirs. */
export async function findHistoryItem(
  userId: string,
  orderId: string,
  now = Date.now(),
): Promise<HistoryItem | null> {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const rows = await db
    .select(select)
    .from(orders)
    .innerJoin(courses, eq(courses.id, orders.courseId))
    .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
    .limit(1);
  return (await withMethods(rows, now))[0] ?? null;
}

/** Adds the method of each order's latest payment and settles the shown status. */
async function withMethods(rows: OrderWithCourse[], now: number): Promise<HistoryItem[]> {
  if (rows.length === 0) return [];
  const paymentRows = await db
    .select({ orderId: payments.orderId, channel: payments.channel })
    .from(payments)
    .where(inArray(payments.orderId, rows.map((row) => row.id)))
    .orderBy(desc(payments.createdAt));
  const channelByOrder = new Map<string, string>();
  for (const payment of paymentRows) {
    if (!channelByOrder.has(payment.orderId)) channelByOrder.set(payment.orderId, payment.channel);
  }

  return rows.map((row) => {
    const methodId = channelByOrder.get(row.id) ?? "";
    const overdue = row.status === "pending" && row.expiresAt.getTime() <= now;
    return {
      orderId: row.id,
      status: overdue ? "expired" : row.status,
      course: {
        slug: row.course.slug,
        title: row.course.title,
        level: row.course.level as Level,
        subject: row.course.subject as Subject,
      },
      methodId,
      methodLabel: findPaymentMethod(methodId)?.label ?? "Metode tidak diketahui",
      total: row.total,
      createdAt: row.createdAt.toISOString(),
      paidAt: row.paidAt?.toISOString() ?? null,
      expiresAt: row.expiresAt.toISOString(),
    };
  });
}
