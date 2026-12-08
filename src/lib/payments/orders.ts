import "server-only";

import { and, desc, eq, gt, inArray, lte, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  courses,
  enrollments,
  orders,
  payments,
  type OrderRow,
  type PaymentRow,
} from "@/db/schema";
import {
  findPaymentMethod,
  paymentFee,
  type PaymentMethod,
} from "@/lib/checkout/payment-methods";
import { findPublishedCourseBySlug } from "@/lib/courses/repository";
import { enrollmentOrderJoin, grantsAccess } from "@/lib/learning/access-rule";

import { mockInstructions } from "./mock-orders";
import {
  PAYMENT_WINDOW_MINUTES,
  type Order,
  type PaymentInstructions,
} from "./types";

/** Until a real provider is connected, instructions come from mockInstructions. */
const PROVIDER = "mock";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

type OrderRecord = {
  order: OrderRow;
  course: { slug: string; title: string };
  payment: PaymentRow | null;
};

function toOrder({ order, course, payment }: OrderRecord): Order {
  const method = payment ? findPaymentMethod(payment.channel) : undefined;
  return {
    id: order.id,
    status: order.status,
    course,
    method: method
      ? { id: method.id, group: method.group, label: method.label }
      : {
          id: payment?.channel ?? "",
          group: payment?.method ?? "qris",
          label: payment?.channel ?? "",
        },
    amount: order.amount,
    fee: order.fee,
    total: order.total,
    createdAt: order.createdAt.toISOString(),
    expiresAt: order.expiresAt.toISOString(),
    instructions: payment?.instructions as PaymentInstructions,
  };
}

/**
 * The order with its course and latest payment. With userId, other users' orders
 * read as missing; null is only for the payment provider, which has no session.
 */
async function findRecord(
  executor: typeof db | Tx,
  orderId: string,
  userId: string | null,
): Promise<OrderRecord | null> {
  const [row] = await executor
    .select({
      order: orders,
      course: { slug: courses.slug, title: courses.title },
      payment: payments,
    })
    .from(orders)
    .innerJoin(courses, eq(courses.id, orders.courseId))
    .leftJoin(payments, eq(payments.orderId, orders.id))
    .where(
      and(
        eq(orders.id, orderId),
        userId === null ? undefined : eq(orders.userId, userId),
      ),
    )
    .orderBy(desc(payments.createdAt))
    .limit(1);
  return row ?? null;
}

/** Ends a pending order and its payment; the status guard keeps a paid order paid. */
async function closeOrder(
  executor: typeof db | Tx,
  orderId: string,
  status: "expired" | "failed",
) {
  await executor
    .update(orders)
    .set({ status })
    .where(and(eq(orders.id, orderId), eq(orders.status, "pending")));
  await executor
    .update(payments)
    .set({ status })
    .where(and(eq(payments.orderId, orderId), eq(payments.status, "pending")));
}

/** Pending orders past their deadline are stored as expired when read. */
async function settle(
  executor: typeof db | Tx,
  record: OrderRecord,
  now: number,
): Promise<OrderRecord> {
  const { order } = record;
  if (order.status !== "pending" || now < order.expiresAt.getTime()) {
    return record;
  }
  await closeOrder(executor, order.id, "expired");
  return {
    ...record,
    order: { ...order, status: "expired" },
    payment: record.payment && { ...record.payment, status: "expired" },
  };
}

export type CreateOrderResult =
  | { ok: true; order: Order; reused: boolean }
  | {
      ok: false;
      reason: "course_not_found" | "method_invalid" | "already_owned";
    };

/**
 * Creates an order and its payment for one course and method. Price and fee are
 * read on the server. An unexpired pending order for the same course and method
 * is returned instead of a duplicate, so a double submit opens the same payment.
 */
export async function createOrder({
  userId,
  courseSlug,
  methodId,
  now,
}: {
  userId: string;
  courseSlug: string;
  methodId: string;
  now: number;
}): Promise<CreateOrderResult> {
  const method = findPaymentMethod(methodId);
  if (!method) return { ok: false, reason: "method_invalid" };
  const course = await findPublishedCourseBySlug(courseSlug);
  if (!course) return { ok: false, reason: "course_not_found" };
  if (await ownsCourse(userId, course.slug)) {
    return { ok: false, reason: "already_owned" };
  }

  const reusable = await findOpenOrder(userId, course.id, method, now);
  if (reusable) return { ok: true, order: reusable, reused: true };

  const orderId = crypto.randomUUID();
  const fee = paymentFee(method, course.price);
  const createdAt = new Date(now);
  const expiresAt = new Date(
    now + PAYMENT_WINDOW_MINUTES[method.group] * 60_000,
  );

  const total = course.price + fee;

  await db.transaction(async (tx) => {
    await tx.insert(orders).values({
      id: orderId,
      userId,
      courseId: course.id,
      amount: course.price,
      fee,
      total,
      createdAt,
      expiresAt,
    });
    await tx.insert(payments).values({
      orderId,
      provider: total === 0 ? "free" : PROVIDER,
      method: method.group,
      channel: method.id,
      amount: total,
      instructions: total === 0 ? null : mockInstructions(orderId, method),
      createdAt,
      expiresAt,
    });
    // A free course has nothing to pay: access opens right away.
    if (total === 0) {
      const record = await findRecord(tx, orderId, userId);
      if (record) await payOrder(tx, record, createdAt);
    }
  });

  const record = await findRecord(db, orderId, userId);
  if (!record) throw new Error(`Order ${orderId} missing right after insert`);
  return { ok: true, order: toOrder(record), reused: false };
}

async function findOpenOrder(
  userId: string,
  courseId: string,
  method: PaymentMethod,
  now: number,
): Promise<Order | null> {
  const [row] = await db
    .select({ id: orders.id })
    .from(orders)
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(
      and(
        eq(orders.userId, userId),
        eq(orders.courseId, courseId),
        eq(orders.status, "pending"),
        gt(orders.expiresAt, new Date(now)),
        eq(payments.channel, method.id),
      ),
    )
    .orderBy(desc(orders.createdAt))
    .limit(1);
  return row ? getOrder(row.id, userId, now) : null;
}

export async function getOrder(
  orderId: string,
  userId: string,
  now: number,
): Promise<Order | null> {
  const record = await findRecord(db, orderId, userId);
  return record ? toOrder(await settle(db, record, now)) : null;
}

/**
 * Marks the order and its latest payment paid and opens the course. Access is
 * unique per user and course, so a repeat never opens it twice.
 */
async function payOrder(
  tx: Tx,
  record: OrderRecord,
  paidAt: Date,
  providerRef?: string,
): Promise<OrderRecord> {
  const { order, payment } = record;
  await tx
    .update(orders)
    .set({ status: "paid", paidAt })
    .where(eq(orders.id, order.id));
  if (payment) {
    await tx
      .update(payments)
      .set({
        status: "paid",
        paidAt,
        ...(providerRef && { providerRef }),
      })
      .where(eq(payments.id, payment.id));
  }
  const opened = await tx
    .insert(enrollments)
    .values({
      userId: order.userId,
      courseId: order.courseId,
      orderId: order.id,
      enrolledAt: paidAt,
    })
    .onConflictDoNothing()
    .returning({ id: enrollments.id });
  if (opened.length === 0) {
    // An enrollment exists already. If its order no longer counts (not paid),
    // this payment is what opens the course: move the enrollment onto it.
    const [existing] = await tx
      .select({
        id: enrollments.id,
        orderId: enrollments.orderId,
        granted: sql<boolean>`${grantsAccess}`,
      })
      .from(enrollments)
      .leftJoin(orders, enrollmentOrderJoin)
      .where(
        and(
          eq(enrollments.userId, order.userId),
          eq(enrollments.courseId, order.courseId),
        ),
      )
      .limit(1);
    if (existing && !existing.granted) {
      await tx
        .update(enrollments)
        .set({ orderId: order.id, enrolledAt: paidAt })
        .where(eq(enrollments.id, existing.id));
    } else if (existing && existing.orderId !== order.id) {
      // Paid twice for one course (e.g. two methods both paid): needs a refund by hand.
      console.warn(
        `[payments] order ${order.id} paid, but user ${order.userId} already had access to course ${order.courseId}`,
      );
    }
  }
  return { ...record, order: { ...order, status: "paid", paidAt } };
}

/**
 * Test mode: pays a pending, unexpired order as the provider would.
 * Repeating it is harmless: a paid order stays paid.
 */
export async function markOrderPaid(
  orderId: string,
  userId: string,
  now: number,
): Promise<Order | null> {
  return db.transaction(async (tx) => {
    const found = await findRecord(tx, orderId, userId);
    if (!found) return null;
    const record = await settle(tx, found, now);
    if (record.order.status !== "pending") return toOrder(record);
    return toOrder(await payOrder(tx, record, new Date(now)));
  });
}

/** What a payment provider reported about one order, in our terms. */
export type ProviderNotification = {
  orderId: string;
  /** The provider's transaction id. */
  providerRef: string | null;
  outcome: "paid" | "pending" | "expired" | "failed";
  /** Amount the provider collected or is collecting, whole Rupiah. */
  amount: number;
};

export type NotificationResult =
  | { applied: true; status: Order["status"] | "failed" }
  | { applied: false; reason: "unknown_order" | "amount_mismatch" | "no_change" };

/**
 * Applies a verified provider notification. Safe to repeat, as providers resend.
 * "paid" wins even over an order we already expired: the money was taken, so the
 * buyer gets the course. "expired" and "failed" only close a pending order.
 */
export async function applyProviderNotification(
  notification: ProviderNotification,
  now: number,
): Promise<NotificationResult> {
  return db.transaction(async (tx) => {
    const record = await findRecord(tx, notification.orderId, null);
    if (!record) return { applied: false, reason: "unknown_order" };
    const { order, payment } = record;

    if (notification.amount !== order.total) {
      return { applied: false, reason: "amount_mismatch" };
    }

    if (notification.providerRef && payment && !payment.providerRef) {
      await tx
        .update(payments)
        .set({ providerRef: notification.providerRef })
        .where(eq(payments.id, payment.id));
    }

    switch (notification.outcome) {
      case "paid":
        if (order.status === "paid") {
          return { applied: false, reason: "no_change" };
        }
        await payOrder(
          tx,
          record,
          new Date(now),
          notification.providerRef ?? undefined,
        );
        return { applied: true, status: "paid" };
      case "expired":
      case "failed":
        if (order.status !== "pending") {
          return { applied: false, reason: "no_change" };
        }
        await closeOrder(tx, order.id, notification.outcome);
        return { applied: true, status: notification.outcome };
      case "pending":
        return { applied: false, reason: "no_change" };
    }
  });
}

export type RetryOrderResult =
  | CreateOrderResult
  | { ok: false; reason: "order_not_found" | "still_payable" | "already_paid" };

/**
 * "Coba lagi" (PRD feature 9): a new order for the same course once the old one
 * expired or failed, with the old method unless another is chosen. Priced again
 * from the database. The old order stays as it was, for the history.
 */
export async function retryOrder(
  orderId: string,
  userId: string,
  now: number,
  methodId?: string,
): Promise<RetryOrderResult> {
  const order = await getOrder(orderId, userId, now);
  if (!order) return { ok: false, reason: "order_not_found" };
  if (order.status === "pending") return { ok: false, reason: "still_payable" };
  if (order.status === "paid") return { ok: false, reason: "already_paid" };
  return createOrder({
    userId,
    courseSlug: order.course.slug,
    methodId: methodId ?? order.method.id,
    now,
  });
}

/** Test-mode shortcut: end the payment window now. */
export async function expireOrder(
  orderId: string,
  userId: string,
  now: number,
): Promise<Order | null> {
  const record = await findRecord(db, orderId, userId);
  if (!record) return null;
  if (record.order.status === "pending") {
    const expiresAt = new Date(now);
    await db
      .update(orders)
      .set({ expiresAt })
      .where(and(eq(orders.id, orderId), eq(orders.status, "pending")));
    await db
      .update(payments)
      .set({ expiresAt })
      .where(
        and(eq(payments.orderId, orderId), eq(payments.status, "pending")),
      );
  }
  // getOrder sees the deadline has passed and stores the order as expired.
  return getOrder(orderId, userId, now);
}

export async function ownsCourse(
  userId: string,
  courseSlug: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .leftJoin(orders, enrollmentOrderJoin)
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(courses.slug, courseSlug),
        grantsAccess,
      ),
    )
    .limit(1);
  return Boolean(row);
}

/** Courses the user may open (see access-rule.ts), newest access first. */
export async function listEnrollments(
  userId: string,
): Promise<
  { enrollmentId: string; courseId: string; slug: string; enrolledAt: number }[]
> {
  const rows = await db
    .select({
      enrollmentId: enrollments.id,
      courseId: courses.id,
      slug: courses.slug,
      enrolledAt: enrollments.enrolledAt,
    })
    .from(enrollments)
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .leftJoin(orders, enrollmentOrderJoin)
    .where(and(eq(enrollments.userId, userId), grantsAccess))
    .orderBy(desc(enrollments.enrolledAt));
  return rows.map((row) => ({
    enrollmentId: row.enrollmentId,
    courseId: row.courseId,
    slug: row.slug,
    enrolledAt: row.enrolledAt.getTime(),
  }));
}

/**
 * Stores every pending order past its deadline as expired, with its payments.
 * Reads already do this per order; this sweep keeps lists (admin transactions,
 * purchase history) right for orders nobody opens again. Returns how many expired.
 */
export async function expireOverdueOrders(now: number): Promise<number> {
  const deadline = new Date(now);
  return db.transaction(async (tx) => {
    const expired = await tx
      .update(orders)
      .set({ status: "expired" })
      .where(and(eq(orders.status, "pending"), lte(orders.expiresAt, deadline)))
      .returning({ id: orders.id });
    if (expired.length > 0) {
      await tx
        .update(payments)
        .set({ status: "expired" })
        .where(
          and(
            eq(payments.status, "pending"),
            inArray(
              payments.orderId,
              expired.map((order) => order.id),
            ),
          ),
        );
    }
    return expired.length;
  });
}
