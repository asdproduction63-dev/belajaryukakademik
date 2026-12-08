import type { PaymentMethod } from "@/lib/checkout/payment-methods";

import type { PaymentInstructions } from "./types";

/** Small stable hash so an order always shows the same VA number and QR. */
function digits(seed: string, length: number): string {
  let hash = 2166136261;
  let out = "";
  while (out.length < length) {
    for (const ch of seed + out.length)
      hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
    out += String(Math.abs(hash) % 10);
  }
  return out;
}

const VA_PREFIX: Record<string, string> = {
  BCA: "39358",
  BNI: "8808",
  BRI: "26215",
  Mandiri: "89608",
  Permata: "8625",
};

/**
 * Stand-in for what the payment provider returns when a transaction is created:
 * a VA number, a QR string, or a hosted card page.
 */
export function mockInstructions(
  orderId: string,
  method: PaymentMethod,
): PaymentInstructions {
  if (method.group === "va") {
    const bank = method.label.replace(" Virtual Account", "");
    const prefix = VA_PREFIX[bank] ?? "8000";
    return {
      kind: "va",
      bank,
      vaNumber: prefix + digits(orderId, 16 - prefix.length),
    };
  }
  if (method.group === "qris") {
    return { kind: "qris", qrString: `MOCK-QRIS-${digits(orderId, 12)}` };
  }
  return { kind: "card", redirectUrl: "#" };
}
