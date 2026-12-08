import { BookOpen, LayoutDashboard, UserRound } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href={routes.catalog}
          className="text-lg font-bold tracking-tight"
        >
          Buka<span className="text-primary">Kelas</span>
        </Link>
        {/* The shell stays static; only the session-dependent links wait. */}
        <Suspense fallback={<div aria-hidden className="h-8 w-36" />}>
          <HeaderNav />
        </Suspense>
      </div>
    </header>
  );
}

/** Signed in: Kelas Saya, Akun (and Admin for admins). Signed out: Masuk and Daftar. */
async function HeaderNav() {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    return (
      <nav aria-label="Akun" className="flex items-center gap-2">
        <Link
          href={routes.signIn}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Masuk
        </Link>
        <Link href={routes.signUp} className={buttonVariants({ size: "sm" })}>
          Daftar
        </Link>
      </nav>
    );
  }

  return (
    <nav aria-label="Akun" className="flex items-center gap-1">
      <Link
        href={routes.myCourses}
        className={buttonVariants({ variant: "ghost", size: "sm", className: "max-sm:h-11" })}
      >
        <BookOpen aria-hidden />
        Kelas Saya
      </Link>
      {user.role === "admin" && (
        <Link
          href={routes.admin}
          aria-label="Panel admin"
          className={buttonVariants({ variant: "ghost", size: "sm", className: "max-sm:size-11" })}
        >
          <LayoutDashboard aria-hidden />
          <span className="max-sm:hidden">Admin</span>
        </Link>
      )}
      <Link
        href={routes.account}
        aria-label={`Akun: ${user.name}`}
        className={buttonVariants({ variant: "ghost", size: "sm", className: "max-sm:size-11" })}
      >
        <UserRound aria-hidden />
        <span className="max-sm:hidden">Akun</span>
      </Link>
    </nav>
  );
}
