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
    <nav aria-label="Bagian akun" className="lg:self-start">
      <ul className="flex gap-2 overflow-x-auto lg:flex-col">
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
                  "flex min-h-11 items-center gap-2 rounded-xl border-2 px-4 font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  current
                    ? "border-foreground bg-foreground text-paper"
                    : "border-foreground/20 bg-card hover:border-foreground",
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
