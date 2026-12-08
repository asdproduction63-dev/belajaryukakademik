import { requireAdminApi } from "@/lib/admin/guard";
import { findTransaction } from "@/lib/admin/transactions-repository";

/**
 * GET /api/admin/transactions/:orderId — one order: buyer, course, price and
 * fee, payment method and provider reference, and its timeline. Admin only.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/admin/transactions/[orderId]">,
) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const transaction = await findTransaction((await ctx.params).orderId);
  if (!transaction) {
    return Response.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }
  return Response.json({ transaction }, { headers: { "Cache-Control": "no-store" } });
}
