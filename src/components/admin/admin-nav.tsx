"use client";

import { BookOpen, GraduationCap, LayoutDashboard, Receipt, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: routes.admin, label: "Ringkasan", icon: LayoutDashboard },
  { href: routes.adminCourses, label: "Kelas & materi", icon: BookOpen },
  { href: routes.adminUsers, label: "Pengguna", icon: Users },
  { href: routes.adminTeachers, label: "Pengajar", icon: GraduationCap },
  { href: routes.adminTransactions, label: "Transaksi", icon: Receipt },
] as const;

/**
 * Admin sections: a tab row under the title on phones and tablets, a side
 * menu from lg up. The current section is marked for screen readers too.
 * The path is only known at request time, so the menu is prerendered without
 * a current item and the marked one streams in.
 */
export function AdminNav() {
  return (
    <Suspense fallback={<NavList pathname={null} />}>
      <CurrentNav />
    </Suspense>
  );
}

function CurrentNav() {
  return <NavList pathname={usePathname()} />;
}

function NavList({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Menu admin" className="max-lg:border-b">
      <ul className="-mb-px flex gap-1 overflow-x-auto lg:mb-0 lg:flex-col">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const current =
            pathname !== null &&
            (href === routes.admin ? pathname === href : pathname.startsWith(href));
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2 px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  "max-lg:border-b-2 lg:min-h-10 lg:rounded-lg",
                  current
                    ? "text-foreground max-lg:border-primary lg:bg-primary/10 lg:text-primary"
                    : "text-muted-foreground hover:text-foreground max-lg:border-transparent lg:hover:bg-muted",
                )}
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
