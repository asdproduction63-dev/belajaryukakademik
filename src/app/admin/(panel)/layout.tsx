import type { Metadata } from "next";

import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: "Panel admin — BukaKelas",
  robots: { index: false },
};

/** Shell of the admin panel: title and section menu. Static; each page checks the role. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16">
      <p className="text-xs font-semibold tracking-wide text-primary uppercase">
        Panel admin
      </p>
      <div className="mt-4 grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-20">
          <AdminNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
