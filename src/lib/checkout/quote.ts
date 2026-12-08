import { z } from "zod";

import type { Course } from "@/lib/courses/types";

import { paymentFee, type PaymentMethod } from "./payment-methods";

const slugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9-]{1,120}$/, "Slug kelas tidak valid");

const methodSchema = z
  .string()
  .trim()
  .regex(/^[a-z_]{1,40}$/, "Metode pembayaran tidak valid");

/** POST /api/checkout. `method` is optional: with it, the quote includes that method's fee. */
export const checkoutRequestSchema = z.object({
  slug: slugSchema,
  method: methodSchema.optional(),
});

/** POST /api/orders/:orderId/retry; without a method the old one is used. */
export const retryOrderRequestSchema = z.object({
  method: methodSchema.optional(),
});

/** POST /api/orders. */
export const createOrderRequestSchema = z.object({
  slug: slugSchema,
  method: methodSchema,
});

export type CheckoutQuote = {
  course: Pick<Course, "id" | "slug" | "title" | "level" | "subject">;
  currency: "IDR";
  /** Whole Rupiah, always read from the database, never from the client. */
  amount: number;
  /** Fee of the chosen method; 0 until a method is chosen. */
  fee: number;
  total: number;
  method: Pick<PaymentMethod, "id" | "group" | "label"> | null;
};

export function buildCheckoutQuote(
  course: Course,
  method?: PaymentMethod,
): CheckoutQuote {
  const fee = method ? paymentFee(method, course.price) : 0;
  return {
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      level: course.level,
      subject: course.subject,
    },
    currency: "IDR",
    amount: course.price,
    fee,
    total: course.price + fee,
    method: method
      ? { id: method.id, group: method.group, label: method.label }
      : null,
  };
}
