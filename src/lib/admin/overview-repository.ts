import "server-only";

import { and, eq, gt, gte, sql } from "drizzle-orm";

import { db } from "@/db";
import { courses, orders } from "@/db/schema";

import type { AdminTransaction } from "./transactions";
import { listTransactions } from "./transactions-repository";

/** Admin overview: catalog, today's orders, this month's sales, latest orders. */
export type AdminOverview = {
  courses: { published: number; hidden: number };
  /** Orders placed today, and orders still payable now. */
  orders: { today: number; pending: number };
  /** Paid this calendar month. */
  month: { revenue: number; paidOrders: number };
  recentOrders: AdminTransaction[];
};

/** Asia/Jakarta is UTC+7 all year (no daylight saving). */
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Start of today and of this month in Jakarta, as instants. */
export function jakartaPeriodStarts(now: number): { day: Date; month: Date } {
  const local = new Date(now + JAKARTA_OFFSET_MS);
  const day = Math.floor(local.getTime() / DAY_MS) * DAY_MS - JAKARTA_OFFSET_MS;
  const month = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - JAKARTA_OFFSET_MS;
  return { day: new Date(day), month: new Date(month) };
}

const countInt = sql<number>`count(*)::int`;

export async function getAdminOverview(now = Date.now()): Promise<AdminOverview> {
  const start = jakartaPeriodStarts(now);
  const [catalog, [today], [pending], [month], recent] = await Promise.all([
    db.select({ published: courses.isPublished, n: countInt }).from(courses).groupBy(courses.isPublished),
    db.select({ n: countInt }).from(orders).where(gte(orders.createdAt, start.day)),
    db
      .select({ n: countInt })
      .from(orders)
      .where(and(eq(orders.status, "pending"), gt(orders.expiresAt, new Date(now)))),
    db
      .select({ n: countInt, revenue: sql<number>`coalesce(sum(${orders.total}), 0)::int` })
      .from(orders)
      .where(and(eq(orders.status, "paid"), gte(orders.paidAt, start.month))),
    listTransactions({ status: null, q: "", page: 1 }, now),
  ]);

  return {
    courses: {
      published: catalog.find((row) => row.published)?.n ?? 0,
      hidden: catalog.find((row) => !row.published)?.n ?? 0,
    },
    orders: { today: today?.n ?? 0, pending: pending?.n ?? 0 },
    month: { revenue: month?.revenue ?? 0, paidOrders: month?.n ?? 0 },
    recentOrders: recent.items.slice(0, 5),
  };
}
