import "server-only";

import { connection } from "next/server";

import { getOrder } from "./orders";

/**
 * The user's order as of this request, with the clock reading it was taken at, so a
 * countdown can start from the same moment. Waits for a request: never prerendered.
 */
export async function loadOrder(orderId: string, userId: string) {
  await connection();
  const now = Date.now();
  return { order: await getOrder(orderId, userId, now), now };
}
