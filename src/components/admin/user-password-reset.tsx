"use client";

import { Check, Copy, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormField, PasswordChecklist } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { resetUserPassword } from "@/lib/admin/users-client";
import { generatePassword } from "@/lib/auth/password";
import { PASSWORD_RULES } from "@/lib/auth/schemas";

/**
 * Gives an account a new password, which also unlocks it. The password is
 * shown in plain text: the admin has to pass it on, and it is not shown again.
 */
export function UserPasswordReset({
  userId,
  name,
  locked,
}: {
  userId: string;
  name: string;
  locked: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  function start() {
    setPassword(generatePassword());
    setError(null);
    setSaved(false);
    setCopied(false);
    setOpen(true);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!PASSWORD_RULES.every((rule) => rule.test(password))) {
      setError("Kata sandi minimal 8 karakter, memuat huruf dan angka.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await resetUserPassword(userId, password);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSaved(true);
    router.refresh();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
    } catch {
      setError("Tidak bisa menyalin otomatis. Salin kata sandinya secara manual.");
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={locked ? "default" : "outline"}
        className="h-11 sm:h-9"
        aria-label={`Reset kata sandi ${name}`}
        onClick={start}
      >
        <KeyRound aria-hidden />
        Reset kata sandi
      </Button>

      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent showCloseButton={false}>
          {saved ? (
            <>
              <DialogHeader>
                <DialogTitle>Kata sandi baru tersimpan</DialogTitle>
                <DialogDescription>
                  Berikan kata sandi ini ke {name}. Setelah ditutup, kata sandinya tidak bisa dilihat lagi.
                </DialogDescription>
              </DialogHeader>
              <p className="rounded-lg border-2 border-foreground/10 bg-muted px-3 py-2.5 font-mono text-lg break-all select-all">
                {password}
              </p>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <DialogFooter>
                <Button type="button" variant="outline" className="h-11 sm:h-9" onClick={copy}>
                  {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                  <span aria-live="polite">{copied ? "Tersalin" : "Salin"}</span>
                </Button>
                <Button type="button" className="h-11 sm:h-9" onClick={() => setOpen(false)}>
                  Selesai
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4">
              <DialogHeader>
                <DialogTitle>Reset kata sandi {name}?</DialogTitle>
                <DialogDescription>
                  Kata sandi lama tidak berlaku lagi{locked ? ", kunci akun dibuka," : ""} dan akun ini keluar dari semua perangkat. Pastikan yang meminta memang pemilik akunnya.
                </DialogDescription>
              </DialogHeader>
              <FormField
                label="Kata sandi baru"
                name="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={72}
                error={error ?? undefined}
                feedback={<PasswordChecklist rules={PASSWORD_RULES} value={password} />}
              />
              <Button
                type="button"
                variant="outline"
                className="h-11 sm:h-9 sm:w-fit"
                onClick={() => {
                  setPassword(generatePassword());
                  setError(null);
                }}
              >
                <RefreshCw aria-hidden />
                Buat acak lagi
              </Button>
              <DialogFooter>
                <Button type="button" variant="outline" className="h-11 sm:h-9" disabled={pending} onClick={() => setOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" className="h-11 sm:h-9" disabled={pending}>
                  {pending && <Loader2 aria-hidden className="animate-spin" />}
                  Simpan kata sandi
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
