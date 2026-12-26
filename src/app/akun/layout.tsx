import type { Metadata } from "next";

import { AccountTabs } from "@/components/account/account-tabs";
import { Swoosh } from "@/components/brand/swoosh";
import { BandTitle, PageBand } from "@/components/page-band";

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
    <main className="flex-1">
      <PageBand>
        <BandTitle>
          <Swoosh>Akun</Swoosh>
        </BandTitle>
      </PageBand>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-6 pb-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 lg:pt-10">
        <AccountTabs />
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
