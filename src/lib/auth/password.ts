/** Wrong passwords in a row before the account is locked. */
export const MAX_SIGN_IN_ATTEMPTS = 3;

// Without characters that are easy to misread (0/o, 1/l/i).
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/** A random password an admin can pass on by chat or phone; meets PASSWORD_RULES. */
export function generatePassword(length = 10): string {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    const value = Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
    if (/[a-z]/.test(value) && /[0-9]/.test(value)) return value;
  }
}
