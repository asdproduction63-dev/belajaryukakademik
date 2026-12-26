import Link from "next/link";

import { Swoosh } from "@/components/brand/swoosh";
import { BandTitle, PageBand } from "@/components/page-band";
import { LEGAL, LEGAL_IS_DRAFT, isPlaceholder } from "@/lib/legal";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Shell for the two legal pages: title, date, a table of contents, and the
 * sections. Long text in one readable column; numbered sections so support can
 * point to "pasal 5".
 */
export function LegalDocument({
  title,
  keyword,
  intro,
  sections,
  current,
}: {
  title: string;
  /** The word under the swoosh, part of `title`. */
  keyword: string;
  intro: React.ReactNode;
  sections: { id: string; heading: string; body: React.ReactNode }[];
  current: "terms" | "privacy";
}) {
  const [before, after] = title.split(keyword);
  return (
    <main className="flex-1">
      <PageBand>
        <BandTitle>
          {before}
          <Swoosh>{keyword}</Swoosh>
          {after}
        </BandTitle>
        <p className="mt-4 text-paper/90">Berlaku sejak {LEGAL.updatedAt}</p>
      </PageBand>
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-8 pb-16 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14">
      <div className="lg:sticky lg:top-24 lg:self-start">
      {LEGAL_IS_DRAFT && (
        <p
          role="note"
          className="mb-6 rounded-2xl border-2 border-dashed border-destructive/50 bg-paper px-4 py-3 text-sm font-medium text-destructive"
        >
          Draf: nama pengelola, email kontak, dan kota belum diisi. Lengkapi di
          src/lib/legal.ts sebelum situs dibuka untuk umum.
        </p>
      )}

      <nav aria-label="Dokumen hukum" className="mb-5 flex flex-wrap gap-2 text-sm">
        <DocLink href={routes.terms} active={current === "terms"}>
          Syarat & Ketentuan
        </DocLink>
        <DocLink href={routes.privacy} active={current === "privacy"}>
          Kebijakan Privasi
        </DocLink>
      </nav>

      <nav
        aria-label="Isi halaman"
        className="rounded-2xl border-2 border-foreground bg-paper p-4 sm:p-5"
      >
        <p className="font-display text-lg font-semibold">Isi</p>
        <ol className="mt-2 grid gap-x-6 gap-y-0.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="inline-flex min-h-11 items-center gap-2 text-primary underline-offset-4 hover:underline sm:min-h-8"
              >
                <span className="w-5 font-display font-semibold tabular-nums">
                  {index + 1}
                </span>
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      </div>

      <div className="max-w-prose">
        <div className="text-lg leading-relaxed">{intro}</div>
        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-h`}
            className="scroll-mt-20 border-b-2 border-foreground/10 py-7 last:border-b-0"
          >
            <h2
              id={`${section.id}-h`}
              className="flex gap-3 text-2xl leading-tight font-semibold"
            >
              <span className="font-bold text-violet tabular-nums">{index + 1}</span>
              {section.heading}
            </h2>
            <div className="mt-3 flex flex-col gap-3 leading-relaxed text-foreground/90 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
              {section.body}
            </div>
          </section>
        ))}
      </div>
      </div>
    </main>
  );
}

function DocLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-11 items-center rounded-full border-2 px-4 font-semibold sm:h-9",
        active
          ? "border-foreground bg-foreground text-paper"
          : "border-foreground/20 bg-paper hover:border-foreground/50",
      )}
    >
      {children}
    </Link>
  );
}

/** An owner fact: shown plainly once filled, highlighted while it is a placeholder. */
export function Fact({ value }: { value: string }) {
  if (!isPlaceholder(value)) return <>{value}</>;
  return (
    <mark className="rounded bg-kunyit/60 px-1 font-semibold text-foreground">
      {value}
    </mark>
  );
}

/** The contact email as a mailto link once it is real. */
export function ContactEmail() {
  if (isPlaceholder(LEGAL.contactEmail)) return <Fact value={LEGAL.contactEmail} />;
  return (
    <a
      href={`mailto:${LEGAL.contactEmail}`}
      className="font-semibold text-primary underline underline-offset-4"
    >
      {LEGAL.contactEmail}
    </a>
  );
}
