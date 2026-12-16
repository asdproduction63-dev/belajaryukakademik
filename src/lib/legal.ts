/**
 * Facts the legal pages need that only the owner can give. Values in square
 * brackets are placeholders: the pages highlight them and show a "draf" notice
 * until every one is replaced. Fill these before opening the site to the public.
 */
export const LEGAL = {
  /** Person or business entity that runs the site (e.g. a CV/PT or a sole proprietor). */
  operator: "[NAMA PENGELOLA]",
  /** Where users send questions, complaints, refund and data requests. */
  contactEmail: "[EMAIL KONTAK]",
  /** City (or full address) of the operator; also decides the governing court. */
  city: "[KOTA]",
  /** Date of the current text, shown on both pages. Update when the text changes. */
  updatedAt: "16 Desember 2026",
  /** Refund window chosen by the owner (days after paying, before opening a paid lesson). */
  refundDays: 7,
} as const;

export function isPlaceholder(value: string) {
  return value.startsWith("[") && value.endsWith("]");
}

/** True while any owner fact is still a placeholder. */
export const LEGAL_IS_DRAFT = [LEGAL.operator, LEGAL.contactEmail, LEGAL.city].some(
  isPlaceholder,
);
