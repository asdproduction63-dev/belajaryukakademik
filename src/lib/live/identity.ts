/**
 * A participant's Agora user account: `<h|s>_<short id>_<name in base64url>`.
 * The server signs it into the token, so nobody can enter under another name
 * or as the teacher, and the room needs no extra lookup to show names.
 * Safe for client and server.
 */

/** `id` is the short id alone: it stays the same when the account is renamed. */
export type Participant = { uid: string; id: string; name: string; isHost: boolean };

/** Agora accepts at most 255 bytes; a name this long stays well below it. */
const MAX_NAME_BYTES = 120;

export function encodeParticipant(shortId: string, name: string, isHost: boolean): string {
  const encoder = new TextEncoder();
  let bytes = new Uint8Array();
  for (const char of name.trim()) {
    const next = encoder.encode(char);
    if (bytes.length + next.length > MAX_NAME_BYTES) break;
    bytes = new Uint8Array([...bytes, ...next]);
  }
  const base64 = btoa(String.fromCharCode(...bytes));
  const safe = base64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  return `${isHost ? "h" : "s"}_${shortId}_${safe}`;
}

export function decodeParticipant(uid: string): Participant {
  const match = /^([hs])_([0-9a-f]+)_([\w-]*)$/.exec(uid);
  let name = "";
  if (match) {
    try {
      const binary = atob(match[3].replaceAll("-", "+").replaceAll("_", "/"));
      name = new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    } catch {
      // Unreadable name: shown as a plain participant.
    }
  }
  return { uid, id: match?.[2] ?? "", name: name || "Peserta", isHost: match?.[1] === "h" };
}
