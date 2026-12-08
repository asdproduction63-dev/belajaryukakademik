import { ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PriceTag } from "@/components/course/price-tag";
import { BuyButton } from "@/components/course/purchase-card";
import { buttonVariants } from "@/components/ui/button";
import type { Course } from "@/lib/courses/types";
import { getLockedClassroom } from "@/lib/learning/classroom";
import { routes } from "@/lib/routes";

/**
 * The classroom seen by someone without access: what is locked and why, and
 * the ways in (buy, try the free lessons, or sign in if they already bought).
 * Shows nothing of the paid material.
 */
export function ClassroomLocked({
  course,
  signedIn,
  hasPreviews,
  returnTo,
}: {
  course: Course;
  signedIn: boolean;
  hasPreviews: boolean;
  /** Where sign-in should bring the visitor back to. */
  returnTo: string;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">
      <Link
        href={routes.course(course.slug)}
        className="mt-2 inline-flex min-h-11 max-w-full items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Detail kelas
      </Link>

      <section className="mt-3 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Lock aria-hidden className="size-6" strokeWidth={2.25} />
        </span>
        <h1 className="text-3xl font-bold leading-tight text-balance">
          Ruang belajar ini khusus pemilik kelas
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {signedIn
            ? `Akunmu belum memiliki kelas ${course.title}. Beli kelasnya untuk membuka semua ${course.lessonCount} pertemuan.`
            : `Masuk dengan akun yang membeli kelas ${course.title}, atau beli kelasnya untuk membuka semua ${course.lessonCount} pertemuan.`}
        </p>

        <div className="mt-2 flex w-full max-w-xs flex-col gap-2">
          <BuyButton course={course} signedIn={signedIn} />
          {!signedIn && (
            <Link
              href={routes.signInThen(returnTo)}
              className={buttonVariants({
                variant: "outline",
                className: "h-11 w-full text-base",
              })}
            >
              Sudah beli? Masuk
            </Link>
          )}
          {hasPreviews && (
            <Link
              href={routes.preview(course.slug)}
              className={buttonVariants({
                variant: "ghost",
                className: "h-11 w-full text-base",
              })}
            >
              Coba materi gratis
            </Link>
          )}
        </div>
        {course.price > 0 && (
          <p className="text-sm text-muted-foreground">
            <PriceTag amount={course.price} className="text-foreground" />{" "}
            sekali bayar, akses selamanya.
          </p>
        )}
      </section>
    </main>
  );
}

/** Locked view for a slug: loads the public course, 404 when it is not on sale. */
export async function ClassroomLockedScreen({
  slug,
  signedIn,
  returnTo,
}: {
  slug: string;
  signedIn: boolean;
  returnTo: string;
}) {
  const locked = await getLockedClassroom(slug);
  if (!locked) notFound();
  return (
    <ClassroomLocked
      course={locked.course}
      hasPreviews={locked.hasPreviews}
      signedIn={signedIn}
      returnTo={returnTo}
    />
  );
}
