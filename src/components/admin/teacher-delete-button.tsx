"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { removeTeacher } from "@/lib/admin/teachers-client";

/**
 * Deleting a profile cannot be undone, so it takes two presses: "Hapus", then
 * "Ya, hapus" beside a "Batal". Hiding the profile is the reversible option.
 */
export function TeacherDeleteButton({ teacherId, name }: { teacherId: string; name: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="h-11 sm:h-8"
        aria-label={`Hapus: ${name}`}
        onClick={() => setAsking(true)}
      >
        <Trash2 aria-hidden />
        Hapus
      </Button>
    );
  }

  return (
    <div role="group" aria-label={`Hapus profil ${name}?`} className="flex flex-col items-end gap-1">
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="sm"
          className="h-11 sm:h-8"
          disabled={pending}
          onClick={() => {
            setAsking(false);
            setError(null);
          }}
        >
          Batal
        </Button>
        <Button
          variant="destructive"
          size="sm"
          className="h-11 sm:h-8"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await removeTeacher(teacherId);
              if (!result.ok) {
                setError(result.error);
                return;
              }
              router.refresh();
            })
          }
        >
          {pending && <Loader2 aria-hidden className="animate-spin" />}
          Ya, hapus permanen
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
