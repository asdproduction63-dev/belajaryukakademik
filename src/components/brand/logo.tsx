import Image from "next/image";
import Link from "next/link";

import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The BelajarYuk!! wordmark, linking home. `tone` picks the file made for the background. */
export function LogoLink({
  tone = "terang",
  className,
}: {
  tone?: "terang" | "gelap";
  className?: string;
}) {
  return (
    <Link
      href={routes.catalog}
      className={cn(
        "inline-flex shrink-0 items-center rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Image
        src={`/brand/logo-${tone}.png`}
        alt="BelajarYuk!! Akademik, ke beranda"
        width={480}
        height={131}
        // In the header on every page, always above the fold.
        loading="eager"
        className="h-9 w-auto sm:h-10"
      />
    </Link>
  );
}
