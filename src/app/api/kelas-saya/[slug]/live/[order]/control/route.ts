import { z } from "zod";

import { readJsonBody } from "@/lib/http";
import {
  getControlState,
  listRemoved,
  muteEveryone,
  muteParticipant,
  readmitParticipant,
  removeParticipant,
} from "@/lib/live/controls";
import { liveError, NO_STORE, requireOpenRoom } from "@/lib/live/gate";
import { participantId } from "@/lib/live/token";

type Ctx = RouteContext<"/api/kelas-saya/[slug]/live/[order]/control">;

/**
 * GET /api/kelas-saya/:slug/live/:order/control — what the teacher decided
 * about the caller: `{ removed, mutedAt }`. Teachers and admins also get
 * `removedPeople`. People in the room ask this every few seconds.
 */
export async function GET(_request: Request, ctx: Ctx) {
  const { slug, order } = await ctx.params;
  const gate = await requireOpenRoom(slug, order, Date.now());
  if ("response" in gate) return gate.response;
  const { user, room } = gate;
  const state = await getControlState(room, participantId(user, room));
  return Response.json(
    { ...state, ...(room.isHost && { removedPeople: await listRemoved(room) }) },
    { headers: NO_STORE },
  );
}

const id = z.string().regex(/^[0-9a-f]{16}$/, "Peserta tidak dikenal");
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("mute_all") }),
  z.object({ action: z.literal("mute"), id }),
  z.object({ action: z.literal("remove"), id, name: z.string().trim().max(120).default("") }),
  z.object({ action: z.literal("readmit"), id }),
]);

/**
 * POST — a teacher's or admin's decision: mute one person or everyone, remove
 * someone for the rest of this session, or let them back in. Answers with
 * `removedPeople`. Nobody can be unmuted from here: a microphone is only ever
 * switched on by its owner.
 */
export async function POST(request: Request, ctx: Ctx) {
  const { slug, order } = await ctx.params;
  const gate = await requireOpenRoom(slug, order, Date.now());
  if ("response" in gate) return gate.response;
  const { room } = gate;
  if (!room.isHost) return liveError(403, "Hanya pengajar yang bisa mengatur peserta");
  const body = await readJsonBody(request, Body);
  if ("response" in body) return body.response;

  const { data } = body;
  switch (data.action) {
    case "mute_all":
      await muteEveryone(room);
      break;
    case "mute":
      await muteParticipant(room, data.id);
      break;
    case "remove":
      await removeParticipant(room, data.id, data.name);
      break;
    case "readmit":
      await readmitParticipant(room, data.id);
      break;
  }
  return Response.json({ removedPeople: await listRemoved(room) }, { headers: NO_STORE });
}
