import Link from "next/link";
import { Suspense } from "react";

import { LogoLink } from "@/components/brand/logo";
import { getSessionUser } from "@/lib/auth/session";
import { PAID_CHECKOUT_OPEN } from "@/lib/payments/availability";
import { routes } from "@/lib/routes";

const BANKS = ["BCA", "BNI", "BRI", "Mandiri", "Permata"];

/**
 * Indigo band that closes every page: the logo made for dark backgrounds, the
 * pages that exist, and how payment works. Only real links.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto bg-foreground text-paper print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.3fr_1fr] sm:gap-10 sm:py-12">
        <div className="flex flex-col gap-3">
          <LogoLink tone="gelap" className="self-start" />
          <p className="max-w-xs text-sm leading-relaxed text-paper/80">
            Kelas online SD, SMP, dan SMA, live di Ruang BelajarYuk atau lewat
            Zoom dan Google Meet. Harga tertulis di depan, rekaman bisa diputar
            ulang.
          </p>
        </div>

        <nav aria-label="Halaman" className="grid grid-cols-2 content-start gap-x-6 gap-y-1 text-sm">
          <p className="col-span-2 mb-1 font-display text-base font-semibold">Jelajahi</p>
          <FooterLink href={routes.catalogSection}>Katalog kelas</FooterLink>
          <FooterLink href={routes.freeSection}>Kelas gratis</FooterLink>
          <FooterLink href={routes.teachers}>Pengajar</FooterLink>
          <FooterLink href={routes.myCourses}>Kelas Saya</FooterLink>
          <Suspense>
            <FooterAccountLinks />
          </Suspense>
          <FooterLink href={routes.terms}>Syarat & Ketentuan</FooterLink>
          <FooterLink href={routes.privacy}>Kebijakan Privasi</FooterLink>
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <p className="font-display text-base font-semibold">Cara bayar</p>
          <p className="leading-relaxed text-paper/80">
            {PAID_CHECKOUT_OPEN
              ? `QRIS, virtual account ${BANKS.join(", ")}, atau kartu Visa, Mastercard, JCB. Status dicek otomatis, kelas terbuka begitu lunas.`
              : "Pembayaran belum tersedia. Kelas gratis sudah bisa diikuti."}
          </p>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-paper/70">
          © 2026 BelajarYuk!! Akademik
        </p>
      </div>
    </footer>
  );
}

/** Signed out: Daftar and Masuk. Signed in: the account page instead. */
async function FooterAccountLinks() {
  const user = await getSessionUser();
  if (user) return <FooterLink href={routes.account}>Akun saya</FooterLink>;
  return (
    <>
      <FooterLink href={routes.signUp}>Daftar akun</FooterLink>
      <FooterLink href={routes.signIn}>Masuk</FooterLink>
    </>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="-mx-2 inline-flex min-h-11 items-center self-start rounded-md px-2 text-paper/85 underline-offset-4 hover:text-paper hover:underline focus-visible:ring-2 focus-visible:ring-kunyit focus-visible:outline-none sm:min-h-8"
    >
      {children}
    </Link>
  );
}
