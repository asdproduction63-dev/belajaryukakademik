import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getSessionUser } from "@/lib/auth/session";
import { safeRedirect } from "@/lib/auth/redirect";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Masuk — BukaKelas",
};

/** Sign-in, then back to `?redirect=`. Signed-in users go there at once. */
export default async function SignInPage({ searchParams }: PageProps<"/masuk">) {
  const { redirect: target } = await searchParams;
  const redirectTo = safeRedirect(target, routes.myCourses);
  if (await getSessionUser()) redirect(redirectTo);

  return (
    <AuthShell
      title="Masuk"
      description="Masuk untuk membuka kelas yang sudah kamu beli dan melanjutkan belajar."
      footer={
        <>
          Belum punya akun?{" "}
          <Link
            href={routes.signUpThen(redirectTo)}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Daftar
          </Link>
        </>
      }
    >
      <SignInForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
