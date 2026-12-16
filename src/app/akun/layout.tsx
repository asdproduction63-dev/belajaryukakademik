import type { Metadata } from "next";

import { AccountTabs } from "@/components/account/account-tabs";
import { Swoosh } from "@/components/brand/swoosh";

export const metadata: Metadata = {
  title: "Akun",
  robots: { index: false },
};

/**
 * Shell of the account area: title and section tabs. Static; pages load the
 * user (and send a teacher account to its own panel).
 */
export default function AccountLayout({ children }: LayoutProps<"/akun">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-16">
      <h1 className="text-3xl sm:text-4xl font-bold leading-tight"><Swoosh>Akun</Swoosh></h1>
      <div className="mt-4">
        <AccountTabs />
      </div>
      <div className="mt-6">{children}</div>
    </main>
  );
}
