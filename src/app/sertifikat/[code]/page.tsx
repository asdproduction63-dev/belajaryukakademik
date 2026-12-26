import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { CertificateActions } from "@/components/certificate/certificate-actions";
import { CertificateSheet } from "@/components/certificate/certificate-sheet";
import { getSessionUser } from "@/lib/auth/session";
import { findCertificateByCode } from "@/lib/certificates/repository";
import { routes } from "@/lib/routes";

// The name stays out of the tab title and link previews; the page itself is not for search engines.
export const metadata: Metadata = {
  title: "Sertifikat",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/**
 * A certificate by its unguessable code. Open to anyone with the link, so it
 * shows only the name, the course, the date and the code (PRD).
 */
export default async function CertificatePage({ params }: PageProps<"/sertifikat/[code]">) {
  await connection();
  const { code } = await params;
  const [found, user] = await Promise.all([findCertificateByCode(code), getSessionUser()]);
  if (!found) notFound();
  const { certificate, ownerId, courseSlug, coursePublished } = found;
  const isOwner = user?.id === ownerId;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 print:max-w-none print:p-0">
      <div className="mb-3 print:hidden">
        {isOwner ? (
          <Link
            href={routes.learn(courseSlug)}
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Ruang belajar
          </Link>
        ) : (
          <div className="h-6" />
        )}
        <div className="mt-2">
          <CertificateActions recipientName={certificate.recipientName} />
        </div>
      </div>
      <CertificateSheet certificate={certificate} />
      <p className="mt-4 text-sm text-muted-foreground print:hidden">
        {isOwner ? (
          "Siapa pun yang punya tautannya bisa melihat nama, judul kelas, tanggal, dan kode ini. Tidak ada data lain yang tampil."
        ) : (
          coursePublished && (
            <>
              Ingin belajar materi yang sama?{" "}
              <Link
                href={routes.course(courseSlug)}
                className="font-semibold text-primary underline underline-offset-4"
              >
                Lihat kelas ini
              </Link>
            </>
          )
        )}
      </p>
    </main>
  );
}
