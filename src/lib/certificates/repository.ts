import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { certificates, courses } from "@/db/schema";

import { normalizeCode } from "./code";

/** Everything a certificate page may show about its owner. */
export type PublicCertificate = {
  code: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: number;
};

export type FoundCertificate = {
  certificate: PublicCertificate;
  /** To recognise the owner on the server; not for the page. */
  ownerId: string;
  courseSlug: string;
  coursePublished: boolean;
};

export async function findCertificateByCode(input: string): Promise<FoundCertificate | null> {
  const code = normalizeCode(input);
  if (!code) return null;
  const [row] = await db
    .select({
      recipientName: certificates.recipientName,
      courseTitle: certificates.courseTitle,
      issuedAt: certificates.issuedAt,
      ownerId: certificates.userId,
      courseSlug: courses.slug,
      coursePublished: courses.isPublished,
    })
    .from(certificates)
    .innerJoin(courses, eq(courses.id, certificates.courseId))
    .where(eq(certificates.certificateCode, code))
    .limit(1);
  if (!row) return null;
  const { recipientName, courseTitle, issuedAt, ...rest } = row;
  return { certificate: { code, recipientName, courseTitle, issuedAt: issuedAt.getTime() }, ...rest };
}
