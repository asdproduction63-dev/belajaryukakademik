"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { UserRole } from "@/db/schema";
import { changeUserRole } from "@/lib/admin/users-client";
import { ROLE_LABEL, ROLE_OPTIONS } from "@/lib/admin/users";
import { cn } from "@/lib/utils";

/**
 * The role dropdown of one account in the admin list. Saving is immediate;
 * on failure the old role comes back with a short message. An admin cannot
 * change their own role.
 */
export function UserRoleSelect({
  userId,
  role,
  isSelf = false,
}: {
  userId: string;
  role: UserRole;
  isSelf?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState<UserRole>(role);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
        Peran
        <select
          value={value}
          disabled={pending || isSelf}
          title={isSelf ? "Peran akunmu sendiri tidak bisa diubah" : undefined}
          onChange={(event) => {
            const next = event.target.value as UserRole;
            const previous = value;
            setValue(next);
            setError(null);
            startTransition(async () => {
              const result = await changeUserRole(userId, next);
              if (!result.ok) {
                setValue(previous);
                setError(result.error);
                return;
              }
              router.refresh();
            });
          }}
          className={cn(
            "h-9 rounded-lg border-2 border-input bg-paper px-2 text-sm text-foreground outline-none transition-colors",
            "hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {ROLE_LABEL[option]}
            </option>
          ))}
        </select>
        {pending && <Loader2 aria-hidden className="size-3.5 animate-spin text-muted-foreground" />}
      </label>
      {error && (
        <p role="alert" className="max-w-40 text-right text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
