"use client";

import { BookOpen, GraduationCap, LayoutDashboard, Receipt, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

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
  const list = useRef<HTMLUListElement>(null);

  // On phones the row scrolls: keep the current section in view.
  useEffect(() => {
    const row = list.current;
    const item = row?.querySelector("[aria-current]")?.parentElement;
    if (row && item) row.scrollLeft = item.offsetLeft - (row.clientWidth - item.clientWidth) / 2;
  }, [pathname]);

  return (
    <nav aria-label="Menu admin">
      <ul ref={list} className="relative flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col">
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
                  "flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[0.95rem] transition-colors focus-visible:ring-3 focus-visible:ring-paper/70 focus-visible:outline-none focus-visible:ring-inset",
                  current
                    ? "bg-paper font-bold text-foreground"
                    : "font-medium text-paper/85 hover:bg-paper/10 hover:text-paper",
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
