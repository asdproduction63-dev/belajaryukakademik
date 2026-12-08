/**
 * Sample buyers and orders for the admin panel: every status, several payment
 * methods, spread over the last ten days, so the overview and the transactions
 * list have something to show. Also gives the demo student a purchase history
 * for the courses they own, plus one expired order to try "Coba lagi".
 *
 * Safe to re-run: order ids are fixed, so existing rows (and anything that
 * happened to them since) are left alone. Times are relative to the first run.
 * Sample buyers have no login; only the demo accounts in seed.ts can sign in.
 */
import { and, eq, isNull } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import {
  enrollments,
  orders,
  payments,
  users,
  type NewOrderRow,
  type NewPaymentRow,
  type NewUserRow,
} from "../src/db/schema";
import { findPaymentMethod, paymentFee } from "../src/lib/checkout/payment-methods";
import { MOCK_COURSES } from "../src/lib/courses/mock-data";
import { PAYMENT_WINDOW_MINUTES } from "../src/lib/payments/types";

type Status = "pending" | "paid" | "expired" | "failed";

const BUYERS: NewUserRow[] = [
  { id: "u-contoh-nadia", name: "Nadia Putri", email: "nadia@contoh.test", role: "student" },
  { id: "u-contoh-raka", name: "Raka Pratama", email: "raka@contoh.test", role: "student" },
  { id: "u-contoh-siti", name: "Siti Aminah", email: "siti@contoh.test", role: "student" },
  { id: "u-contoh-bagas", name: "Bagas Wicaksono", email: "bagas@contoh.test", role: "student" },
  { id: "u-contoh-aulia", name: "Aulia Rahman", email: "aulia@contoh.test", role: "student" },
  { id: "u-contoh-dimas", name: "Dimas Saputra", email: "dimas@contoh.test", role: "student" },
];

const slugOf = (mockId: string) => MOCK_COURSES.find((course) => course.id === mockId)!.slug;

/**
 * [order no., buyer, course slug, method, minutes before the first seed run,
 * outcome, minutes from order to payment]. Newest first. A pending order is
 * recent enough to still be payable right after seeding.
 */
const SAMPLE_ORDERS: [n: number, userId: string, slug: string, method: string, minutesAgo: number, status: Status, paidAfter?: number][] = [
  [112, "u-contoh-nadia", slugOf("c-009"), "va_bca", 25, "pending"],
  [111, "u-contoh-raka", slugOf("c-004"), "qris", 50, "paid", 3],
  [110, "u-contoh-siti", slugOf("c-008"), "card", 75, "failed"],
  [109, "u-contoh-bagas", slugOf("c-007"), "qris", 140, "paid", 1],
  [108, "u-contoh-aulia", slugOf("c-001"), "qris", 13 * 60, "expired"],
  [107, "u-contoh-dimas", slugOf("c-005"), "va_mandiri", 15 * 60, "expired"],
  [106, "u-contoh-nadia", slugOf("c-002"), "va_bni", 18 * 60, "paid", 47],
  [105, "u-contoh-raka", slugOf("c-006"), "card", 24 * 60, "paid", 1],
  [104, "u-contoh-siti", slugOf("c-003"), "qris", 37 * 60, "expired"],
  [103, "u-contoh-bagas", slugOf("c-009"), "va_bri", 2 * 24 * 60, "expired"],
  [102, "u-contoh-aulia", slugOf("c-004"), "va_permata", 3 * 24 * 60, "paid", 130],
  [101, "u-contoh-dimas", slugOf("c-001"), "qris", 4 * 24 * 60, "paid", 2],
  // The demo student: their owned courses were bought, and one order lapsed.
  [204, "u-demo", "fisika-sma-kelas-10-gerak-dan-hukum-newton", "qris", 10 * 24 * 60, "paid", 2],
  [203, "u-demo", "kimia-sma-kelas-11-stoikiometri-dan-larutan", "va_bca", 36 * 24 * 60, "paid", 90],
  [202, "u-demo", "matematika-smp-kelas-8-aljabar-dan-persamaan-garis", "card", 49 * 24 * 60, "paid", 1],
  [201, "u-demo", slugOf("c-002"), "qris", 2 * 24 * 60, "expired"],
];

const orderId = (n: number) => `5eed0000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export async function seedSampleTransactions(db: NodePgDatabase, idBySlug: Map<string, string>) {
  const buyers = await db.insert(users).values(BUYERS).onConflictDoNothing();
  console.log(`Seeded ${buyers.rowCount ?? 0} sample buyers.`);

  const now = Date.now();
  const orderRows: NewOrderRow[] = [];
  const paymentRows: NewPaymentRow[] = [];
  const paidOrders: { userId: string; courseId: string; orderId: string; paidAt: Date }[] = [];

  for (const [n, userId, slug, methodId, minutesAgo, status, paidAfter = 2] of SAMPLE_ORDERS) {
    const course = MOCK_COURSES.find((item) => item.slug === slug);
    const courseId = idBySlug.get(slug);
    const method = findPaymentMethod(methodId);
    if (!course || !courseId || !method) throw new Error(`Contoh pesanan ${n} tidak valid`);

    const createdAt = new Date(now - minutesAgo * 60_000);
    const expiresAt = new Date(createdAt.getTime() + PAYMENT_WINDOW_MINUTES[method.group] * 60_000);
    const paidAt = status === "paid" ? new Date(createdAt.getTime() + paidAfter * 60_000) : null;
    const fee = paymentFee(method, course.price);
    const id = orderId(n);

    orderRows.push({ id, userId, courseId, amount: course.price, fee, total: course.price + fee, status, createdAt, expiresAt, paidAt });
    paymentRows.push({
      orderId: id,
      provider: "mock",
      providerRef: `SEED-${n}`,
      method: method.group,
      channel: method.id,
      amount: course.price + fee,
      status,
      createdAt,
      expiresAt,
      paidAt,
    });
    if (paidAt) paidOrders.push({ userId, courseId, orderId: id, paidAt });
  }

  const inserted = await db.insert(orders).values(orderRows).onConflictDoNothing().returning({ id: orders.id });
  const fresh = new Set(inserted.map((row) => row.id));
  const newPayments = paymentRows.filter((row) => fresh.has(row.orderId));
  if (newPayments.length > 0) await db.insert(payments).values(newPayments).onConflictDoNothing();
  console.log(`Seeded ${inserted.length} sample orders (${orderRows.length - inserted.length} already there).`);

  // A paid order opens the course. The demo student's access came first (seed.ts),
  // so it only gains the order it was bought with.
  let opened = 0;
  for (const paid of paidOrders) {
    const added = await db
      .insert(enrollments)
      .values({ userId: paid.userId, courseId: paid.courseId, orderId: paid.orderId, enrolledAt: paid.paidAt })
      .onConflictDoNothing();
    opened += added.rowCount ?? 0;
    await db
      .update(enrollments)
      .set({ orderId: paid.orderId })
      .where(and(eq(enrollments.userId, paid.userId), eq(enrollments.courseId, paid.courseId), isNull(enrollments.orderId)));
  }
  console.log(`Seeded ${opened} sample enrollments from paid orders.`);
}
