import type { NextRequest } from "next/server";

import { facetCounts, filterCourses, parseCatalogFilters } from "@/lib/courses/filters";
import { getPublishedCourses } from "@/lib/courses/queries";

/**
 * GET /api/courses?jenjang=SMP&mapel=matematika&q=aljabar
 * Public catalog: published courses only, all filters combined (AND), matched
 * the same way as the catalog page. `facets`: how many courses each level or
 * subject would show next to the other active filters. Unknown filter values
 * are ignored rather than rejected. Served from the catalog cache, which admin
 * changes refresh at once.
 */
export async function GET(request: NextRequest) {
  const filters = parseCatalogFilters(request.nextUrl.searchParams);
  const all = await getPublishedCourses();
  const items = filterCourses(all, filters);
  return Response.json({ filters, total: items.length, items, facets: facetCounts(all, filters) });
}
