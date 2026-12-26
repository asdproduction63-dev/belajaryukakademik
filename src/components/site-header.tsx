import { BookOpen, GraduationCap, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { UserAvatar } from "@/components/account/user-avatar";
import { LogoLink } from "@/components/brand/logo";
import { SiteMenu, SiteNav } from "@/components/site-nav";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Solid cream bar: the logo carries the color, the bar stays quiet. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground bg-background print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-1 px-4">
        <LogoLink />
        <SiteNav />
        <div className="flex items-center gap-1">
          {/* The shell stays static; only the session-dependent links wait. */}
          <Suspense fallback={<div aria-hidden className="h-11 w-24 sm:w-36" />}>
            <HeaderNav />
          </Suspense>
          <SiteMenu
            account={
              <Suspense>
                <MenuAccountLinks />
              </Suspense>
            }
          />
        </div>
      </div>
    </header>
  );
}

const navLink = cn(
  buttonVariants({ variant: "ghost" }),
  "h-11 px-3 text-[0.95rem] font-semibold max-sm:px-2.5",
);

/** Signed in: Kelas Saya, the panel of staff, the account. Signed out: Masuk and Daftar. */
async function HeaderNav() {
  await connection();
  const user = await getSessionUser();

  if (!user) {
    return (
      <nav aria-label="Akun" className="flex items-center gap-1.5">
        <Link href={routes.signIn} className={cn(navLink, "max-[399px]:hidden")}>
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
        <span className="max-[399px]:sr-only">Kelas Saya</span>
      </Link>
      {/* Phones find the panel in the menu. */}
      {user.role === "admin" ? (
        <Link href={routes.admin} className={cn(navLink, "max-md:hidden")}>
          <LayoutDashboard aria-hidden />
          Admin
        </Link>
      ) : user.role === "guru" ? (
        <Link href={routes.teacherPanel} className={cn(navLink, "max-md:hidden")}>
          <GraduationCap aria-hidden />
          Panel guru
        </Link>
      ) : null}
      <Link
        href={routes.account}
        aria-label={`Akun: ${user.name}`}
        title={user.name}
        className="ml-1 inline-flex size-11 items-center justify-center rounded-full transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-0"
      >
        <UserAvatar name={user.name} image={user.image} />
      </Link>
    </nav>
  );
}

async function MenuAccountLinks() {
  await connection();
  const user = await getSessionUser();
  if (!user) return <Link href={routes.signIn}>Masuk ke akun</Link>;
  return (
    <>
      <Link href={routes.myCourses}>Kelas Saya</Link>
      {user.role === "admin" && <Link href={routes.admin}>Panel admin</Link>}
      {user.role === "guru" && <Link href={routes.teacherPanel}>Panel guru</Link>}
      <Link href={routes.account}>Akun saya</Link>
    </>
  );
}
