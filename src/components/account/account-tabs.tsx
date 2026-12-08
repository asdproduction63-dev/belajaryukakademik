"use client";

import { Receipt, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const TABS = [
  { href: routes.account, label: "Profil", icon: UserRound },
  { href: routes.accountHistory, label: "Riwayat transaksi", icon: Receipt },
] as const;

/** Sections of the account area; the current one is marked for screen readers too. */
export function AccountTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Bagian akun" className="border-b">
      <ul className="-mb-px flex gap-1 overflow-x-auto">
        {TABS.map(({ href, label, icon: Icon }) => {
          const current =
            href === routes.account
              ? pathname === href
              : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  current
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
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
