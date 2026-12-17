import "server-only";

import { createHash } from "node:crypto";

import { RtcRole, RtcTokenBuilder } from "agora-token";

import type { SessionUser } from "@/lib/auth/session";

import { encodeParticipant } from "./identity";
import type { LiveRoom } from "./room";

/** What the browser needs to join one room as one person. */
export type LiveTicket = {
  appId: string;
  channel: string;
  uid: string;
  token: string;
  /** The token runs until the room closes: there is no renewal after it. */
  final: boolean;
  /** The last time the teacher muted this person, so it is not applied again. */
  mutedAt: number | null;
};

/**
 * Tokens are short and renewed by asking the server again. Whoever was removed
 * or lost access gets no new one, and Agora itself then ends their connection,
 * even if their browser ignores the request to leave.
 */
const TOKEN_MS = 10 * 60 * 1000;

const channelOf = (room: LiveRoom) => `lesson-${room.lessonId}`;

/** Other participants see this id, so it must not reveal the account id. */
export function participantId(user: SessionUser, room: LiveRoom): string {
  return createHash("sha256").update(`${channelOf(room)}:${user.id}`).digest("hex").slice(0, 16);
}

/**
 * Signs a ticket for an open room; null when Agora is not configured. It never
 * outlives the room: Agora then disconnects whoever is still inside.
 * The uid is stable per user and room, so one account is in a room only once.
 */
export function createLiveTicket(
  user: SessionUser,
  room: LiveRoom,
  mutedAt: number | null,
  now: number,
): LiveTicket | null {
  const appId = process.env.AGORA_APP_ID;
  const certificate = process.env.AGORA_APP_CERTIFICATE;
  if (!appId || !certificate) return null;

  const channel = channelOf(room);
  const uid = encodeParticipant(participantId(user, room), user.name, room.isHost);
  const left = room.closesAt - now;
  const final = left <= TOKEN_MS;
  const seconds = Math.max(1, Math.ceil((final ? left : TOKEN_MS) / 1000));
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
  return token ? { appId, channel, uid, token, final, mutedAt } : null;
}
