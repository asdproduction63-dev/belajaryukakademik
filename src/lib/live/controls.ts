import "server-only";

import { and, asc, eq, gte, inArray } from "drizzle-orm";

import { db } from "@/db";
import { liveControls } from "@/db/schema";

import type { LiveRoom } from "./room";

const EVERYONE = "*";

/** How a teacher's decisions apply to one participant of the current session. */
export type ControlState = { removed: boolean; mutedAt: number | null };

export type RemovedPerson = { id: string; name: string };

export async function getControlState(room: LiveRoom, participantId: string): Promise<ControlState> {
  // Nobody removes or mutes a teacher.
  if (room.isHost) return { removed: false, mutedAt: null };
  const rows = await db
    .select()
    .from(liveControls)
    .where(
      and(
        eq(liveControls.lessonId, room.lessonId),
        inArray(liveControls.participantId, [participantId, EVERYONE]),
      ),
    );
  const mutes = rows
    .map((row) => row.mutedAt?.getTime() ?? 0)
    .filter((time) => time >= room.opensAt);
  return {
    removed: rows.some((row) => row.removedAt !== null && row.removedAt.getTime() >= room.opensAt),
    mutedAt: mutes.length > 0 ? Math.max(...mutes) : null,
  };
}

export async function listRemoved(room: LiveRoom): Promise<RemovedPerson[]> {
  return db
    .select({ id: liveControls.participantId, name: liveControls.name })
    .from(liveControls)
    .where(
      and(
        eq(liveControls.lessonId, room.lessonId),
        gte(liveControls.removedAt, new Date(room.opensAt)),
      ),
    )
    .orderBy(asc(liveControls.removedAt));
}

async function write(
  room: LiveRoom,
  participantId: string,
  change: { name?: string; mutedAt?: Date; removedAt?: Date },
) {
  await db
    .insert(liveControls)
    .values({ lessonId: room.lessonId, participantId, ...change })
    .onConflictDoUpdate({
      target: [liveControls.lessonId, liveControls.participantId],
      set: change,
    });
}

export const muteEveryone = (room: LiveRoom) => write(room, EVERYONE, { mutedAt: new Date() });

export const muteParticipant = (room: LiveRoom, id: string) => write(room, id, { mutedAt: new Date() });

export const removeParticipant = (room: LiveRoom, id: string, name: string) =>
  write(room, id, { name, removedAt: new Date() });

export async function readmitParticipant(room: LiveRoom, id: string): Promise<void> {
  await db
    .update(liveControls)
    .set({ removedAt: null })
    .where(and(eq(liveControls.lessonId, room.lessonId), eq(liveControls.participantId, id)));
}
