import { requireAdminApi } from "@/lib/admin/guard";
import { TeacherFormSchema } from "@/lib/admin/teacher-schema";
import { createTeacher, listAdminTeachers } from "@/lib/admin/teachers-repository";
import { readJsonBody } from "@/lib/http";
import { revalidateTeachers } from "@/lib/teachers/queries";

const NO_STORE = { "Cache-Control": "no-store" };

/** GET /api/admin/teachers — every teacher profile, shown or hidden. Admin only. */
export async function GET() {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const teachers = await listAdminTeachers();
  return Response.json({ total: teachers.length, teachers }, { headers: NO_STORE });
}

/**
 * POST /api/admin/teachers — add a profile. Body: name, headline, subjects[],
 * levels[], bio, education ("" for none), photoUrl ("" or https), sortOrder,
 * isPublished. 201 with the teacher; 400 invalid (with `fields`).
 */
export async function POST(request: Request) {
  const gate = await requireAdminApi();
  if ("response" in gate) return gate.response;
  const body = await readJsonBody(request, TeacherFormSchema);
  if ("response" in body) return body.response;

  const teacher = await createTeacher(body.data);
  revalidateTeachers();
  return Response.json({ teacher }, { status: 201, headers: NO_STORE });
}
