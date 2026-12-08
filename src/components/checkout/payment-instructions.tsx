"use client";

import { Check, Copy, CreditCard, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/payments/types";
import { routes } from "@/lib/routes";

import {
  CountdownBanner,
  ExpiredNotice,
  useRemaining,
} from "./payment-countdown";
import { MockPaymentControls } from "./mock-payment-controls";

/** Checkout step 2b: how to pay, with the time left. Turns into the expired state at zero. */
export function PaymentInstructions({
  order,
  renderedAt,
}: {
  order: Order;
  renderedAt: number;
}) {
  const router = useRouter();
  const remaining = useRemaining(order.expiresAt, renderedAt);
  // Arriving from the pay form keeps its scroll position; start at the countdown.
  useEffect(() => window.scrollTo(0, 0), []);
  const closed =
    order.status === "expired" || order.status === "failed" || remaining <= 0;

  if (closed) {
    return (
      <ExpiredNotice orderId={order.id} failed={order.status === "failed"} />
    );
  }

  return (
    <section aria-labelledby="pay-heading" className="flex flex-col gap-5">
      <CountdownBanner remaining={remaining} expiresAt={order.expiresAt} />

      <h2 id="pay-heading" className="text-lg font-semibold">
        Cara bayar dengan {order.method.label}
      </h2>

      {order.instructions.kind === "va" && (
        <VirtualAccount
          bank={order.instructions.bank}
          number={order.instructions.vaNumber}
          total={order.total}
        />
      )}
      {order.instructions.kind === "qris" && (
        <Qris code={order.instructions.qrString} total={order.total} />
      )}
      {order.instructions.kind === "card" && <Card total={order.total} />}

      <CheckStatusLink orderId={order.id} />
      <MockPaymentControls
        orderId={order.id}
        onSettled={() => router.push(routes.paymentStatus(order.id))}
      />
    </section>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      aria-label={copied ? `${label} tersalin` : `Salin ${label}`}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied ? "Tersalin" : "Salin"}
    </Button>
  );
}

function AmountRow({ total }: { total: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-xs text-muted-foreground">
          Jumlah yang harus dibayar
        </p>
        <p className="text-xl font-bold tabular-nums">{formatRupiah(total)}</p>
      </div>
      <CopyButton value={String(total)} label="jumlah" />
    </div>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm marker:text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  );
}

function VirtualAccount({
  bank,
  number,
  total,
}: {
  bank: string;
  number: string;
  total: number;
}) {
  const grouped = number.replace(/(\d{4})(?=\d)/g, "$1 ");
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 border-2 border-foreground/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">
            Nomor virtual account {bank}
          </p>
          <p className="font-mono text-lg font-bold whitespace-nowrap sm:text-xl tracking-wide tabular-nums">
            {grouped}
          </p>
        </div>
        <CopyButton value={number} label="nomor virtual account" />
      </div>
      <div className="border-t pt-4">
        <AmountRow total={total} />
      </div>
      <details className="group rounded-lg bg-muted/60 px-4 py-3" open>
        <summary className="cursor-pointer text-sm font-medium">
          Lewat m-banking
        </summary>
        <div className="mt-3">
          <Steps
            items={[
              `Buka aplikasi m-banking ${bank} dan masuk.`,
              "Pilih menu Transfer, lalu Virtual Account.",
              "Masukkan nomor virtual account di atas.",
              "Pastikan nama BelajarYuk Akademik dan jumlahnya sesuai, lalu konfirmasi.",
            ]}
          />
        </div>
      </details>
      <details className="rounded-lg bg-muted/60 px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium">
          Lewat ATM
        </summary>
        <div className="mt-3">
          <Steps
            items={[
              `Masukkan kartu ATM ${bank} dan PIN.`,
              "Pilih Transfer, lalu Virtual Account.",
              "Masukkan nomor virtual account, periksa jumlahnya, lalu konfirmasi.",
              "Simpan struk sebagai bukti.",
            ]}
          />
        </div>
      </details>
    </div>
  );
}

/** Placeholder pattern from the code; the provider's real QR image replaces it. */
function QrPattern({ code }: { code: string }) {
  const size = 21;
  const cells: [number, number][] = [];
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (finder(x, y)) continue;
      const c = code.charCodeAt((x * 7 + y * 13) % code.length);
      if ((c * (x + 3) * (y + 5)) % 3 === 0) cells.push([x, y]);
    }
  }
  const finderAt = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="white" />
      <rect x={x + 2} y={y + 2} width={3} height={3} />
    </g>
  );
  return (
    <svg
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      className="size-52 rounded-lg bg-white"
      role="img"
      aria-label="Kode QRIS"
    >
      {finderAt(0, 0)}
      {finderAt(size - 7, 0)}
      {finderAt(0, size - 7)}
      {cells.map(([x, y]) => (
        <rect key={`${x}:${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  );
}

function Qris({ code, total }: { code: string; total: number }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 border-2 border-foreground/10">
      <div className="flex flex-col items-center gap-2">
        <QrPattern code={code} />
        <p className="text-xs text-muted-foreground">
          Berlaku untuk satu kali bayar
        </p>
      </div>
      <div className="border-t pt-4">
        <AmountRow total={total} />
      </div>
      <Steps
        items={[
          "Buka GoPay, OVO, DANA, ShopeePay, atau m-banking yang mendukung QRIS.",
          "Pilih Scan / Bayar, lalu arahkan kamera ke kode di atas.",
          "Periksa nama BelajarYuk Akademik dan jumlahnya, lalu konfirmasi.",
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Membuka dari HP ini? Simpan tangkapan layar kode, lalu pilih gambar itu
        dari menu scan aplikasi pembayaranmu.
      </p>
    </div>
  );
}

function Card({ total }: { total: number }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-5 border-2 border-foreground/10">
      <AmountRow total={total} />
      <p className="text-sm text-muted-foreground">
        Data kartu diisi di halaman aman milik penyedia pembayaran, bukan di
        BelajarYuk Akademik. Siapkan kartu dan HP untuk kode verifikasi dari bankmu.
      </p>
      {/* The provider's hosted card page is linked once the payment integration lands. */}
      <Button size="lg" disabled className="h-11 w-full text-base">
        <CreditCard aria-hidden />
        Isi data kartu
      </Button>
    </div>
  );
}

/** Opens the status page, which follows the payment provider's updates on its own. */
function CheckStatusLink({ orderId }: { orderId: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-muted/60 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-muted-foreground">
        Status berubah otomatis setelah pembayaran diterima. Sudah bayar?
      </p>
      <Link
        href={routes.paymentStatus(orderId)}
        className={buttonVariants({
          variant: "outline",
          className: "shrink-0",
        })}
      >
        <RefreshCw aria-hidden />
        Cek status pembayaran
      </Link>
    </div>
  );
}
