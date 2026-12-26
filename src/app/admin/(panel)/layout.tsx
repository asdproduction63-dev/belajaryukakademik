import type { Metadata } from "next";

import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: "Panel admin",
  robots: { index: false },
};

/** Shell of the admin panel: title and section menu. Static; each page checks the role. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main data-app-shell className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-16 lg:pt-8">
      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-10">
        <aside className="min-w-0 rounded-2xl bg-foreground p-2 text-paper lg:sticky lg:top-24 lg:rounded-3xl lg:p-3">
          <p className="hidden px-3 pt-2 pb-3 font-display text-lg font-semibold lg:block">Panel admin</p>
          <AdminNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
