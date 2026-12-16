/**
 * Live sessions run in our own room (Agora) or on Zoom or Google Meet; this
 * module names the platform from lessons.meeting_url and moves times between the admin form (WIB) and the database.
 * Safe for client and server.
 */

export type MeetingPlatform = "Ruang BelajarYuk" | "Zoom" | "Google Meet";

/**
 * Stored in lessons.meeting_url when the session runs in the site's own room.
 * Not a link: who may enter is decided per request (see lib/live/room.ts).
 */
export const LIVE_ROOM = "belajaryuk:room";

/** The platform of a stored meeting_url, or null when it is none we support. */
export function meetingPlatform(url: string): MeetingPlatform | null {
  if (url === LIVE_ROOM) return "Ruang BelajarYuk";
  let host: string;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    host = parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
  if (host === "zoom.us" || host.endsWith(".zoom.us")) return "Zoom";
  if (host === "meet.google.com") return "Google Meet";
  return null;
}

/** A meeting counts as upcoming until this long after it started (it may still be running). */
export const LIVE_WINDOW_MS = 2 * 60 * 60 * 1000;

/** The site's own room opens this long before the scheduled start. */
export const LIVE_EARLY_MS = 15 * 60 * 1000;

const WIB_OFFSET = "+07:00";
const INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** `<input type="datetime-local">` value, read as Jakarta time; null when empty or malformed. */
export function wibInputToDate(value: string): Date | null {
  if (!INPUT_PATTERN.test(value)) return null;
  const date = new Date(`${value}:00${WIB_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isWibInput(value: string) {
  return wibInputToDate(value) !== null;
}

/** A stored time as the admin form shows it (Jakarta time). */
export function dateToWibInput(date: Date | null): string {
  if (!date) return "";
  // Shift to WIB, then read the UTC fields: no dependence on the server's zone.
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 16);
}

const scheduleFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** "Sab, 14 Des, 09.00 WIB" */
export function formatSchedule(time: number | Date): string {
  return `${scheduleFormat.format(time)} WIB`;
}
