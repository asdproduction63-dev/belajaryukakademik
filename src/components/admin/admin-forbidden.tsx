import { ShieldAlert } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/routes";

/** Shown on admin pages to a signed-in user without the admin role. */
export function AdminForbidden() {
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert aria-hidden className="size-6" strokeWidth={2.25} />
      </span>
      <h2 className="font-semibold">Halaman ini khusus admin</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Akunmu tidak punya akses ke panel admin. Kalau seharusnya punya, minta
        admin lain menambahkan peranmu.
      </p>
      <div className="mt-2 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Link
          href={routes.catalog}
          className={buttonVariants({ className: "h-11 px-6 sm:h-9" })}
        >
          Kembali ke katalog
        </Link>
        <Link
          href={routes.adminSignIn}
          className={buttonVariants({ variant: "outline", className: "h-11 px-6 sm:h-9" })}
        >
          Masuk dengan akun admin
        </Link>
      </div>
    </section>
  );
}
