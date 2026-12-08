import { BookOpen, LayoutDashboard, UserRound } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { LogoLink } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Solid cream bar: the logo carries the color, the bar stays quiet. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground/10 bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <LogoLink />
        {/* The shell stays static; only the session-dependent links wait. */}
        <Suspense fallback={<div aria-hidden className="h-11 w-36" />}>
          <HeaderNav />
        </Suspense>
      </div>
    </header>
  );
}

const navLink = cn(
  buttonVariants({ variant: "ghost" }),
  "h-11 px-3 text-[0.95rem] font-semibold max-sm:px-2.5",
);

/** Signed in: Kelas Saya, Akun (and Admin for admins). Signed out: Masuk and Daftar. */
async function HeaderNav() {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    return (
      <nav aria-label="Akun" className="flex items-center gap-1.5">
        <Link href={routes.signIn} className={navLink}>
          Masuk
        </Link>
        <Link
          href={routes.signUp}
          className={buttonVariants({ className: "h-11 px-4 text-[0.95rem]" })}
        >
          Daftar
        </Link>
      </nav>
    );
  }

  return (
    <nav aria-label="Akun" className="flex items-center gap-0.5">
      <Link href={routes.myCourses} className={navLink}>
        <BookOpen aria-hidden />
        Kelas Saya
      </Link>
      {user.role === "admin" && (
        <Link href={routes.admin} aria-label="Panel admin" className={cn(navLink, "max-sm:w-11")}>
          <LayoutDashboard aria-hidden />
          <span className="max-sm:hidden">Admin</span>
        </Link>
      )}
      <Link href={routes.account} aria-label={`Akun: ${user.name}`} className={cn(navLink, "max-sm:w-11")}>
        <UserRound aria-hidden />
        <span className="max-sm:hidden">Akun</span>
      </Link>
    </nav>
  );
}
