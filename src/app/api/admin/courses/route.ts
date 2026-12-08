import type { NextRequest } from "next/server";

import { courseErrorResponse } from "@/lib/admin/course-errors";
import { CourseFormSchema } from "@/lib/admin/course-schema";
import {
  createCourse,
  listAdminCourses,
  parsePublicationFilter,
} from "@/lib/admin/courses-repository";
import { requireAdminApi } from "@/lib/admin/guard";
import { parseCatalogFilters } from "@/lib/courses/filters";
import { revalidateCatalog } from "@/lib/courses/revalidate";
import { readJsonBody } from "@/lib/http";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/admin/courses?status=tayang|tersembunyi&jenjang=SMP&mapel=ipa&q=…
 * Every course, shown or hidden, with its lesson count; filters are optional
 * and combined. Admin only.
 */
export async function GET(request: NextRequest) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const params = request.nextUrl.searchParams;
  const courses = await listAdminCourses(
    parseCatalogFilters(params),
    parsePublicationFilter(params.get("status")),
  );
  return Response.json({ total: courses.length, courses }, { headers: NO_STORE });
}

/**
 * POST /api/admin/courses — add a course (PRD feature 14). Body: title, slug,
 * level, subject, price (whole Rupiah), description, syllabus ("a; b; c"),
 * thumbnailUrl ("" for none), isPublished (must be false: no lessons yet).
 * 201 with the course; 400 invalid (with `fields`); 409 slug taken.
 */
export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, CourseFormSchema);
  if ("response" in body) return body.response;

  const result = await createCourse(body.data);
  if (!result.ok) return courseErrorResponse(result.reason);
  revalidateCatalog();
  return Response.json({ course: result.course }, { status: 201, headers: NO_STORE });
}
