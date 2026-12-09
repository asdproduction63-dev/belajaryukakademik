import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getSessionUser } from "@/lib/auth/session";
import { safeRedirect } from "@/lib/auth/redirect";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Daftar",
};

/**
 * Sign-up (PRD user flow step 4): name, email, password, then straight back to
 * `?redirect=` (e.g. the course being bought). Signed-in users go there at once.
 */
export default async function SignUpPage({ searchParams }: PageProps<"/daftar">) {
  const { redirect: target } = await searchParams;
  const redirectTo = safeRedirect(target, routes.myCourses);
  if (await getSessionUser()) redirect(redirectTo);

  const buying = redirectTo.startsWith("/kelas/") || redirectTo.startsWith("/checkout/");
  return (
    <AuthShell
      variant="signup"
      title="Buat akun"
      description={
        buying
          ? "Satu langkah lagi: buat akun supaya kelas yang kamu beli tersimpan di akunmu."
          : "Simpan kelas yang kamu beli dan progres belajarmu di satu akun."
      }
      footer={
        <>
          Sudah punya akun?{" "}
          <Link
            href={routes.signInThen(redirectTo)}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Masuk
          </Link>
        </>
      }
    >
      <SignUpForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
