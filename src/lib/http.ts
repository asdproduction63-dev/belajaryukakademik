import type { z } from "zod";

/**
 * Reads a JSON body and checks it against `schema`. Returns the data, or the error
 * Response to send back. JSON only: a cross-site HTML form cannot send this content
 * type without a CORS preflight.
 */
export async function readJsonBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.infer<T> } | { response: Response }> {
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    return {
      response: Response.json(
        { error: "Gunakan Content-Type application/json" },
        { status: 415 },
      ),
    };
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      response: Response.json(
        { error: "Body bukan JSON yang valid" },
        { status: 400 },
      ),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      response: Response.json(
        {
          error: "Permintaan tidak valid",
          issues: parsed.error.issues.map((issue) => issue.message),
          // First message per top-level field, for forms to show in place.
          fields: Object.fromEntries(
            [...parsed.error.issues]
              .reverse()
              .filter((issue) => typeof issue.path[0] === "string")
              .map((issue) => [issue.path[0], issue.message]),
          ),
        },
        { status: 400 },
      ),
    };
  }
  return { data: parsed.data };
}
