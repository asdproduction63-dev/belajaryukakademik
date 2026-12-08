"use client";

import { Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/sign-in";
import { routes } from "@/lib/routes";

/** Signs out and returns to the catalog. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setFailed(false);
            const result = await signOut();
            if (!result.ok) {
              setFailed(true);
              return;
            }
            router.push(routes.catalog);
            router.refresh();
          })
        }
        className="h-11 sm:h-9"
      >
        {pending ? (
          <Loader2 aria-hidden className="animate-spin" />
        ) : (
          <LogOut aria-hidden />
        )}
        {pending ? "Keluar…" : "Keluar"}
      </Button>
      {failed && (
        <p role="alert" className="mt-1.5 text-sm text-destructive">
          Gagal keluar. Coba lagi.
        </p>
      )}
    </>
  );
}
