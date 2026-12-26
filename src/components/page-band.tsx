import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { LEVEL_STYLE } from "@/components/course/level-badge";
import type { Level } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

/**
 * The colored band that opens a page (DESIGN.md, "Pita halaman"). Pages of a
 * course wear the color of its level; every other page wears the brand indigo.
 */
export function PageBand({
  level,
  back,
  children,
  className,
}: {
  level?: Level;
  back?: { href: string; label: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-b-2 border-foreground",
        level ? LEVEL_STYLE[level].tint : "band-indigo bg-primary text-paper",
      )}
    >
      <div className={cn("mx-auto w-full max-w-6xl px-4 pt-7 pb-8 sm:pt-10 sm:pb-11", back && "pt-2 sm:pt-3", className)}>
        {back && (
          <Link
            href={back.href}
            className="mb-2 inline-flex min-h-11 max-w-full items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-current/40 focus-visible:outline-none"
          >
            <ArrowLeft aria-hidden className="size-4 shrink-0" />
            <span className="line-clamp-1">{back.label}</span>
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}

/** Title of a band; the page body starts right under it. */
export function BandTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 className={cn("max-w-3xl text-[2.1rem] leading-[1.08] font-bold text-balance sm:text-5xl", className)}>
      {children}
    </h1>
  );
}
