/** 32 characters without 0/O and 1/I, which are easy to mix up on paper. */
export const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const CODE = new RegExp(`^BY(-[${CODE_ALPHABET}]{4}){4}$`);

/** The stored form of a code from a link or typed from paper; null when it cannot be one. */
export function normalizeCode(input: string): string | null {
  const code = input.trim().toUpperCase();
  return CODE.test(code) ? code : null;
}
