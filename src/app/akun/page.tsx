import { BookOpen, Clock, Receipt } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { getAccountSummary } from "@/lib/account/summary";
import { getSessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

const joinedFormat = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** Profile tab: who is signed in and shortcuts into what they own and paid. */
export default async function AccountPage() {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.account));
  if (user.role === "guru") redirect(routes.teacherPanel);

  const summary = await getAccountSummary(user.id);
  if (!summary) notFound();
  const account = { ...summary, name: user.name, email: user.email };
  const initials = account.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="profile-heading"
        className="flex flex-wrap items-center gap-4 rounded-3xl border-2 border-foreground bg-card p-5 sm:p-6"
      >
        <span
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary font-display text-2xl font-semibold text-paper"
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="profile-heading" className="truncate text-2xl font-bold">
            {account.name}
          </h2>
          <p className="truncate text-sm text-muted-foreground">
            {account.email}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Bergabung sejak {joinedFormat.format(new Date(account.joinedAt))}
          </p>
        </div>
        <div className="w-full sm:w-auto [&>button]:w-full sm:[&>button]:w-auto">
          <SignOutButton />
        </div>
      </section>

      <section aria-label="Ringkasan" className="grid grid-cols-3 gap-2 sm:gap-3">
        <SummaryLink
          href={routes.myCourses}
          icon={BookOpen}
          value={account.ownedCourses}
          label="kelas dimiliki"
        />
        <SummaryLink
          href={routes.accountHistory}
          icon={Receipt}
          value={account.transactions}
          label="transaksi"
        />
        <SummaryLink
          href={routes.accountHistory}
          icon={Clock}
          value={account.pendingPayments}
          label="menunggu pembayaran"
          highlight={account.pendingPayments > 0}
        />
      </section>
    </div>
  );
}

function SummaryLink({
  href,
  icon: Icon,
  value,
  label,
  highlight = false,
}: {
  href: string;
  icon: typeof BookOpen;
  value: number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-16 flex-col gap-2 rounded-2xl border-2 border-foreground/12 bg-card p-3 transition-colors hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-5"
    >
      <Icon
        aria-hidden
        className={
          highlight ? "size-5 text-amber-600" : "size-5 text-muted-foreground"
        }
      />
      <span>
        <span className="block font-display text-3xl font-bold tabular-nums">
          {value}
        </span>
        <span className="block text-xs leading-snug text-muted-foreground sm:text-sm">
          {label}
        </span>
      </span>
    </Link>
  );
}
