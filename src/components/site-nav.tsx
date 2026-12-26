"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: routes.catalogSection, label: "Kelas" },
  { href: routes.freeSection, label: "Coba gratis" },
  { href: routes.teachers, label: "Pengajar" },
  { href: routes.otherPrograms, label: "Program ngaji" },
] as const;

/** Site sections in the header, from md up. The path is only known at request time. */
export function SiteNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <CurrentNavLinks />
    </Suspense>
  );
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Utama" className="mr-auto ml-4 hidden md:block">
      <ul className="flex">
        {LINKS.map(({ href, label }) => {
          const current = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-lg px-3 text-[0.95rem] font-semibold decoration-violet decoration-3 underline-offset-8 hover:bg-foreground/[0.06] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  current && "underline",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phones: the same sections in a sheet. `account` holds the links that depend on who is signed in. */
export function SiteMenu({ account }: { account: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label="Buka menu"
        className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-foreground/[0.06] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:hidden"
      >
        <Menu aria-hidden className="size-6" />
      </DialogTrigger>
      <DialogContent className="top-0 left-0 max-w-none translate-x-0 translate-y-0 gap-2 rounded-t-none rounded-b-3xl border-b-2 border-foreground p-4 pb-6 text-base sm:max-w-none">
        <DialogTitle className="flex h-9 items-center text-xl font-semibold">Menu</DialogTitle>
        <nav
          aria-label="Menu situs"
          className="flex flex-col [&_a]:flex [&_a]:min-h-12 [&_a]:items-center [&_a]:border-t-2 [&_a]:border-foreground/10 [&_a]:font-display [&_a]:text-lg [&_a]:font-semibold [&_a]:focus-visible:ring-3 [&_a]:focus-visible:ring-ring/50 [&_a]:focus-visible:outline-none"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          {account}
        </nav>
      </DialogContent>
    </Dialog>
  );
}
