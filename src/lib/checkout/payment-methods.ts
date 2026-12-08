/**
 * Payment methods offered at checkout (PRD: QRIS, bank virtual account, card).
 * Fees are placeholder values until the payment provider is chosen; the buyer
 * always sees the fee before paying, so the total never surprises them.
 */

import { formatRupiah } from "@/lib/format";
export type PaymentGroup = "qris" | "va" | "card";

export type PaymentMethod = {
  id: string;
  group: PaymentGroup;
  label: string;
  hint: string;
  fee: { flat: number; percent: number };
};

export const PAYMENT_GROUPS: { id: PaymentGroup; label: string }[] = [
  { id: "qris", label: "QRIS" },
  { id: "va", label: "Transfer virtual account" },
  { id: "card", label: "Kartu kredit / debit" },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "qris",
    group: "qris",
    label: "QRIS",
    hint: "Scan dari GoPay, OVO, DANA, ShopeePay, atau m-banking",
    fee: { flat: 0, percent: 0.7 },
  },
  ...(["BCA", "BNI", "BRI", "Mandiri", "Permata"] as const).map(
    (bank): PaymentMethod => ({
      id: `va_${bank.toLowerCase()}`,
      group: "va",
      label: `${bank} Virtual Account`,
      hint: "Transfer lewat m-banking, internet banking, atau ATM",
      fee: { flat: 4000, percent: 0 },
    }),
  ),
  {
    id: "card",
    group: "card",
    label: "Visa, Mastercard, JCB",
    hint: "Data kartu diproses penyedia pembayaran, tidak disimpan di BelajarYuk Akademik",
    fee: { flat: 2000, percent: 2.9 },
  },
];

export function findPaymentMethod(id: string): PaymentMethod | undefined {
  return PAYMENT_METHODS.find((method) => method.id === id);
}

/** Fee in whole Rupiah, rounded up so the provider's cut is always covered. */
export function paymentFee(method: PaymentMethod, amount: number): number {
  if (amount === 0) return 0;
  // Percent as whole basis points first: 100000 * 2.9 / 100 would ceil to 2901.
  const basisPoints = Math.round(method.fee.percent * 100);
  return method.fee.flat + Math.ceil((amount * basisPoints) / 10000);
}

/** How the fee is described next to the method, e.g. "0,7%" or "Rp 4.000". */
export function describeFee(method: PaymentMethod): string {
  const parts: string[] = [];
  if (method.fee.percent > 0)
    parts.push(`${method.fee.percent.toLocaleString("id-ID")}%`);
  if (method.fee.flat > 0) parts.push(formatRupiah(method.fee.flat));
  return parts.length > 0 ? `Biaya ${parts.join(" + ")}` : "Tanpa biaya";
}
