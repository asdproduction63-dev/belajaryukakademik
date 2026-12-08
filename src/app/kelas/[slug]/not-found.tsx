import { SearchX } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

/** Unknown slugs and courses taken off the catalog land here; draft titles are never shown. */
export default function CourseNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-3 px-4 py-20 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <SearchX className="size-6" strokeWidth={2.25} />
      </span>
      <h1 className="text-3xl font-bold leading-tight">Kelas tidak tersedia</h1>
      <p className="text-muted-foreground">
        Kelas ini sudah tidak dibuka di katalog, atau alamatnya salah. Kalau
        kamu sudah membelinya, kelas tetap bisa dibuka dari Kelas Saya.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Link href={routes.catalog} className={buttonVariants()}>
          Lihat kelas lain
        </Link>
        <Link
          href={routes.myCourses}
          className={buttonVariants({ variant: "outline" })}
        >
          Kelas Saya
        </Link>
      </div>
    </main>
  );
}
