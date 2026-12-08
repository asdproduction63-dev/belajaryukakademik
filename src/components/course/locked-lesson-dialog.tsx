"use client";

import { Lock } from "lucide-react";
import Link from "next/link";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Course, Lesson } from "@/lib/courses/types";
import { routes } from "@/lib/routes";

import { PriceTag } from "./price-tag";
import { BuyButton } from "./purchase-card";

type Props = {
  lesson: Lesson;
  course: Course;
  signedIn: boolean;
  hasPreviews: boolean;
  /** The row the user taps; rendered inside the trigger button. */
  children: React.ReactNode;
};

/** Tapping a locked lesson explains why it is locked and offers the way to unlock it. */
export function LockedLessonDialog({
  lesson,
  course,
  signedIn,
  hasPreviews,
  children,
}: Props) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`${lesson.title}, terkunci. Lihat cara membuka`}
        className="block w-full text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted"
      >
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <span className="mb-1 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Lock aria-hidden className="size-5" />
          </span>
          <DialogTitle>Materi ini masih terkunci</DialogTitle>
          <DialogDescription>
            &ldquo;{lesson.title}&rdquo; (pertemuan {lesson.orderIndex}) terbuka
            setelah kamu membeli kelas. Semua pertemuan langsung bisa diakses
            begitu pembayaran berhasil.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg bg-muted/60 px-4 py-3">
          <p className="text-sm text-muted-foreground">{course.title}</p>
          <PriceTag amount={course.price} className="text-xl" />
        </div>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <BuyButton course={course} signedIn={signedIn} />
          {hasPreviews && (
            <Link
              href={routes.preview(course.slug)}
              className="py-1 text-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Coba materi gratis dulu
            </Link>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
