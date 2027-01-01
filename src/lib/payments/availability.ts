/**
 * Paid classes stay closed until a real payment provider can create charges:
 * the instructions in mock-orders.ts are not real accounts. Free classes are
 * not affected. Typed as boolean so both branches stay type-checked.
 */
export const PAID_CHECKOUT_OPEN: boolean = false;

export const PAYMENTS_CLOSED_MESSAGE = "Pembayaran belum tersedia. Kelas berbayar belum bisa dibeli dari situs ini.";

export function checkoutClosed(amount: number): boolean {
  return amount > 0 && !PAID_CHECKOUT_OPEN;
}
