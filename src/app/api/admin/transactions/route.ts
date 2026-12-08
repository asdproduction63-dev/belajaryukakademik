import type { NextRequest } from "next/server";

import { requireAdminApi } from "@/lib/admin/guard";
import { parseTransactionQuery } from "@/lib/admin/transactions";
import { listTransactions } from "@/lib/admin/transactions-repository";

/**
 * GET /api/admin/transactions?status=pending|paid|expired|failed&q=…&page=1
 * Every order, newest first, 50 per page (PRD feature 15). `q` searches buyer
 * name or email, course title and order number. Also returns the count per
 * status for the search and the Rupiah paid among the matching orders. Admin only.
 */
export async function GET(request: NextRequest) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const list = await listTransactions(parseTransactionQuery(request.nextUrl.searchParams));
  return Response.json(list, { headers: { "Cache-Control": "no-store" } });
}
