import Image from "next/image";

import { Swoosh } from "@/components/brand/swoosh";
import { formatIssueDate } from "@/lib/certificates/format";
import type { PublicCertificate } from "@/lib/certificates/repository";

/** The certificate itself. On paper it fills one A4 landscape page (globals.css, "Certificate"). */
export function CertificateSheet({ certificate }: { certificate: PublicCertificate }) {
  return (
    <article className="certificate grid gap-7 rounded-2xl border-3 border-foreground bg-paper px-6 py-9 wrap-anywhere md:aspect-[297/210] md:content-between md:px-16 md:py-14">
      <Image
        src="/brand/logo-terang.png"
        alt="BelajarYuk!! Akademik"
        width={480}
        height={131}
        loading="eager"
        className="certificate-logo h-14 w-auto justify-self-start md:h-20"
      />
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-semibold">Sertifikat penyelesaian kelas</h1>
        <p>Diberikan kepada</p>
        <p className="certificate-name font-display text-4xl leading-tight font-bold md:text-6xl">
          <Swoosh className="whitespace-normal">{certificate.recipientName}</Swoosh>
        </p>
        <p className="mt-3">yang telah menyelesaikan semua pertemuan dan lulus semua kuis di kelas</p>
        <p className="certificate-course font-display text-xl leading-snug font-semibold text-violet md:text-3xl">
          {certificate.courseTitle}
        </p>
      </div>
      <dl className="flex flex-wrap gap-x-11 gap-y-3.5 border-t-2 pt-4">
        <div>
          <dt className="text-sm text-muted-foreground">Tanggal terbit</dt>
          <dd className="font-bold">{formatIssueDate(certificate.issuedAt)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Kode sertifikat</dt>
          <dd className="font-bold tabular-nums">{certificate.code}</dd>
        </div>
      </dl>
    </article>
  );
}
