import "server-only";

import { createHash } from "node:crypto";

import { RtcRole, RtcTokenBuilder } from "agora-token";

import type { SessionUser } from "@/lib/auth/session";

import { encodeParticipant } from "./identity";
import type { LiveRoom } from "./room";

/** What the browser needs to join one room as one person. */
export type LiveTicket = { appId: string; channel: string; uid: string; token: string };

/**
 * Signs a ticket for an open room; null when Agora is not configured. It ends
 * when the room closes, and Agora then disconnects whoever is still inside.
 * The uid is stable per user and room, so one account is in a room only once.
 */
export function createLiveTicket(user: SessionUser, room: LiveRoom, now: number): LiveTicket | null {
  const appId = process.env.AGORA_APP_ID;
  const certificate = process.env.AGORA_APP_CERTIFICATE;
  if (!appId || !certificate) return null;

  const channel = `lesson-${room.lessonId}`;
  // Other participants see the uid, so it must not reveal the account id.
  const shortId = createHash("sha256").update(`${channel}:${user.id}`).digest("hex").slice(0, 16);
  const uid = encodeParticipant(shortId, user.name, room.isHost);
  const seconds = Math.max(1, Math.ceil((room.closesAt - now) / 1000));
  const token = RtcTokenBuilder.buildTokenWithUserAccount(
    appId,
    certificate,
    channel,
    uid,
    RtcRole.PUBLISHER,
    seconds,
    seconds,
  );
  // The builder answers "" when the id or certificate is malformed.
  return token ? { appId, channel, uid, token } : null;
}
