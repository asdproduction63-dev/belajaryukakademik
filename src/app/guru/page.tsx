import { GraduationCap } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Swoosh } from "@/components/brand/swoosh";
import { ChangePasswordForm } from "@/components/guru/change-password-form";
import { getSessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Panel guru",
  robots: { index: false },
};

/**
 * The teacher panel: the account's own password change, nothing else. Gurus
 * are made by an admin; classes and teacher profiles stay in the admin panel.
 */
export default async function TeacherPanelPage() {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect(routes.signInThen(routes.teacherPanel));
  if (user.role === "admin") redirect(routes.admin);
  if (user.role !== "guru") redirect(routes.account);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-16">
      <h1 className="text-3xl leading-tight font-bold">
        <Swoosh>Panel guru</Swoosh>
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Halo, {user.name}. Akun guru hanya bisa mengubah kata sandi di sini;
        data kelas dan profil guru diatur admin.
      </p>

      <section className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl p-5 border-2 border-foreground/10">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <GraduationCap className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <SignOutButton />
      </section>

      <section
        aria-labelledby="password-heading"
        className="mt-6 rounded-2xl p-5 border-2 border-foreground/10"
      >
        <h2 id="password-heading" className="text-lg font-semibold">
          Ubah kata sandi
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Masukkan kata sandi sekarang, lalu kata sandi baru. Sesi di perangkat
          lain akan keluar.
        </p>
        <div className="mt-4">
          <ChangePasswordForm />
        </div>
      </section>
    </main>
  );
}
