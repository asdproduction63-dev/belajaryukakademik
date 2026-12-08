import { requireAdminApi } from "@/lib/admin/guard";
import { getAdminOverview } from "@/lib/admin/overview-repository";

/**
 * GET /api/admin/overview — courses shown and hidden, orders today (Asia/Jakarta)
 * and still payable, this month's paid revenue, and the five latest orders.
 * Admin only.
 */
export async function GET() {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  return Response.json(await getAdminOverview(), { headers: { "Cache-Control": "no-store" } });
}
