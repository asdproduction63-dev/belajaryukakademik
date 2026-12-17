import { BookOpen, ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AdminForbidden } from "@/components/admin/admin-forbidden";
import { UserPasswordReset } from "@/components/admin/user-password-reset";
import { UserRoleSelect } from "@/components/admin/user-role-select";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/admin/guard";
import { ROLE_LABEL, parseUserQuery } from "@/lib/admin/users";
import { listAdminUsers } from "@/lib/admin/users-repository";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Pengguna · Panel admin" };

const joined = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function pageHref(q: string, page = 1) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${routes.adminUsers}?${query}` : routes.adminUsers;
}

/**
 * Every registered account, locked ones first, then newest: who signed up, their role, and the
 * courses they can open. Admins check here who has joined the site.
 */
export default async function AdminUsersPage({
  searchParams,
}: PageProps<"/admin/pengguna">) {
  await connection();
  const admin = await requireAdmin(routes.adminUsers);
  if (!admin) return <AdminForbidden />;

  const params = await searchParams;
  const query = parseUserQuery({
    get: (name) => (typeof params[name] === "string" ? params[name] : null),
  });
  const { q } = query;
  const list = await listAdminUsers(query);

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold leading-tight">Pengguna</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {list.counts.all} akun terdaftar · {list.counts.student} murid ·{" "}
            {list.counts.guru} guru · {list.counts.admin} admin
          </p>
          {list.lockedCount > 0 && (
            <p className="mt-1 text-sm font-medium text-destructive">
              {list.lockedCount} akun terkunci karena salah kata sandi, menunggu reset darimu.
            </p>
          )}
        </div>
        <Link
          href={routes.adminUserNew}
          className={buttonVariants({ className: "h-11 w-full sm:h-9 sm:w-auto" })}
        >
          <Plus aria-hidden />
          Tambah akun
        </Link>
      </header>

      <form role="search" action={routes.adminUsers} className="flex gap-2">
        <label htmlFor="q" className="sr-only">
          Cari nama atau email
        </label>
        <Input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Cari nama atau email"
          className="h-11 flex-1 px-3 sm:h-9"
        />
        <Button type="submit" variant="outline" className="h-11 sm:h-9" aria-label="Cari">
          <Search aria-hidden />
          <span className="max-sm:hidden">Cari</span>
        </Button>
      </form>

      {list.items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-foreground/20 px-6 py-12 text-center">
          <p className="font-medium">Tidak ada akun yang cocok</p>
          <p className="text-sm text-muted-foreground">
            Coba kata kunci lain, atau lihat semua akun terdaftar.
          </p>
          <Link
            href={routes.adminUsers}
            className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
          >
            Hapus pencarian
          </Link>
        </div>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border-2 border-foreground/10">
          {list.items.map((user) => (
            <li
              key={user.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary uppercase"
                >
                  {user.name.trim().charAt(0) || "?"}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="flex flex-wrap items-center gap-2 leading-snug font-medium">
                    {user.name}
                    <Badge
                      variant={
                        user.role === "admin"
                          ? "default"
                          : user.role === "guru"
                            ? "success"
                            : "outline"
                      }
                    >
                      {ROLE_LABEL[user.role]}
                    </Badge>
                    {user.locked && <Badge variant="destructive">Terkunci</Badge>}
                    {user.id === admin.id && (
                      <span className="text-xs font-normal text-muted-foreground">(kamu)</span>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Terdaftar {joined.format(new Date(user.createdAt))}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <UserRoleSelect
                    userId={user.id}
                    role={user.role}
                    isSelf={user.id === admin.id}
                  />
                  <UserPasswordReset userId={user.id} name={user.name} locked={user.locked} />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                  {user.courses.length === 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Belum punya akses kelas
                    </span>
                  ) : (
                    user.courses.map((course) => (
                      <Link
                        key={course.id}
                        href={routes.course(course.slug)}
                        className="inline-flex min-h-8 max-w-full items-center gap-1 rounded-full bg-muted px-2.5 text-xs font-medium transition-colors hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <BookOpen aria-hidden className="size-3.5 shrink-0" />
                        <span className="truncate">{course.title}</span>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {list.pageCount > 1 && (
        <nav aria-label="Halaman pengguna" className="flex items-center justify-between gap-2 text-sm">
          {list.page > 1 ? (
            <Link
              href={pageHref(q, list.page - 1)}
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline sm:min-h-8"
            >
              <ChevronLeft aria-hidden className="size-4" />
              Lebih baru
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground tabular-nums">
            Halaman {list.page} dari {list.pageCount}
          </span>
          {list.page < list.pageCount ? (
            <Link
              href={pageHref(q, list.page + 1)}
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline sm:min-h-8"
            >
              Lebih lama
              <ChevronRight aria-hidden className="size-4" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
