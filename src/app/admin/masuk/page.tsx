import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getSessionUser } from "@/lib/auth/session";
import { safeRedirect } from "@/lib/auth/redirect";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Masuk admin — BukaKelas",
  robots: { index: false },
};

/**
 * Admin sign-in, then back to `?redirect=` (only inside the panel). An admin
 * already signed in goes there at once; a student sees the form.
 */
export default async function AdminSignInPage({
  searchParams,
}: PageProps<"/admin/masuk">) {
  const { redirect: target } = await searchParams;
  const wanted = safeRedirect(target, routes.admin);
  const inPanel =
    wanted === routes.admin || wanted.startsWith(`${routes.admin}/`);
  const redirectTo = inPanel ? wanted : routes.admin;
  const user = await getSessionUser();
  if (user?.role === "admin") redirect(redirectTo);

  return (
    <AuthShell
      title="Masuk panel admin"
      description="Khusus pengelola BukaKelas: atur kelas, materi, dan pantau transaksi."
      footer={
        <>
          Kamu siswa?{" "}
          <Link
            href={routes.signIn}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Masuk sebagai siswa
          </Link>
        </>
      }
    >
      <SignInForm redirectTo={redirectTo} variant="admin" />
    </AuthShell>
  );
}
