import type { Metadata } from "next";

import { AccountTabs } from "@/components/account/account-tabs";

export const metadata: Metadata = {
  title: "Akun — BukaKelas",
  robots: { index: false },
};

/** Shell of the account area: title and section tabs. Static; pages load the user. */
export default function AccountLayout({ children }: LayoutProps<"/akun">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-16">
      <h1 className="text-2xl font-bold tracking-tight">Akun</h1>
      <div className="mt-4">
        <AccountTabs />
      </div>
      <div className="mt-6">{children}</div>
    </main>
  );
}
