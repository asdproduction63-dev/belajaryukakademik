"use client";

import { Link2, Printer, Share2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const wide = "h-11 text-base max-sm:w-full";

/** Print or save as PDF, share, and copy the link. All of them work on the page's own address. */
export function CertificateActions({ recipientName }: { recipientName: string }) {
  const [message, setMessage] = useState("");

  const link = () => location.origin + location.pathname;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setMessage("Tautan sertifikat tersalin.");
    } catch {
      setMessage(`Browser menolak menyalin. Salin tautan ini: ${link()}`);
    }
  };

  const share = async () => {
    // Desktop browsers without a share sheet get the link instead.
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: `Sertifikat ${recipientName}`, url: link() });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) await copy();
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={() => window.print()} className={wide}>
          <Printer aria-hidden />
          Cetak atau simpan PDF
        </Button>
        <Button type="button" variant="outline" onClick={share} className={wide}>
          <Share2 aria-hidden />
          Bagikan
        </Button>
        <Button type="button" variant="outline" onClick={copy} className={wide}>
          <Link2 aria-hidden />
          Salin tautan
        </Button>
      </div>
      <p role="status" className="min-h-5 text-sm wrap-anywhere text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
