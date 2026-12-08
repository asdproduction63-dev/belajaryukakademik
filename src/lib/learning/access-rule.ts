import "server-only";

import { eq, isNull, or } from "drizzle-orm";

import { enrollments, orders } from "@/db/schema";

/**
 * The one rule for course access: an enrollment counts only when the order
 * behind it is paid, or when it has no order (granted by an admin). Enrollments
 * are written only on payment, but every read checks again, so an order that is
 * later reversed or tampered with never keeps a course open.
 *
 * Use with `enrollmentOrderJoin` as a left join on orders.
 */
export const grantsAccess = or(
  isNull(enrollments.orderId),
  eq(orders.status, "paid"),
)!;

export const enrollmentOrderJoin = eq(orders.id, enrollments.orderId);
