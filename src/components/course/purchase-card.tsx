import { Check } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { Course } from "@/lib/courses/types";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { BuyButtonLabel } from "./buy-button-label";
import { CourseThumbnail } from "./course-thumbnail";
import { PriceTag } from "./price-tag";

const PERKS = [
  "Kelas terbuka otomatis setelah pembayaran berhasil",
  "Bayar lewat QRIS, virtual account, atau kartu",
  "Akses materi kapan saja dari HP atau laptop",
];

/** `signedIn` decides where buying starts: checkout, or sign-up first (PRD flow step 4). */
type Props = { course: Course; signedIn: boolean; className?: string };

export function PurchaseCard({ course, signedIn, className }: Props) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10",
        className,
      )}
    >
      <CourseThumbnail course={course} className="hidden lg:flex" />
      <div className="flex flex-col gap-4 p-5">
        <div>
          <p className="text-sm text-muted-foreground">Harga kelas</p>
          <PriceTag amount={course.price} className="text-3xl" />
          <p className="mt-1 text-xs text-muted-foreground">
            Sekali bayar untuk akses penuh. Biaya metode pembayaran (jika ada)
            ditampilkan sebelum kamu membayar.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <BuyButton course={course} signedIn={signedIn} />
          {!signedIn && (
            <p className="text-center text-xs text-muted-foreground">
              Perlu akun untuk membeli. Sudah punya?{" "}
              <Link
                href={routes.signInThen(routes.course(course.slug))}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Masuk
              </Link>
            </p>
          )}
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          <li className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
            {course.lessonCount} pertemuan
          </li>
          {PERKS.map((perk) => (
            <li key={perk} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              {perk}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function BuyButton({ course, signedIn, className }: Props) {
  // Signed out: sign up first, then come back to this course to continue buying.
  const href = signedIn
    ? routes.checkout(course.slug)
    : routes.signUpThen(routes.course(course.slug));
  return (
    <Link
      href={href}
      aria-label={`Beli kelas ${course.title}`}
      className={buttonVariants({
        size: "lg",
        className: cn("h-11 w-full text-base", className),
      })}
    >
      <BuyButtonLabel>
        {course.price === 0 ? "Ikuti Kelas" : "Beli Kelas"}
      </BuyButtonLabel>
    </Link>
  );
}

/** Phones: price and buy button stay reachable while reading the page. */
export function MobileBuyBar({ course, signedIn }: Omit<Props, "className">) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Harga kelas</p>
          <PriceTag amount={course.price} className="text-lg" />
        </div>
        <BuyButton
          course={course}
          signedIn={signedIn}
          className="ml-auto w-auto px-6"
        />
      </div>
    </div>
  );
}
