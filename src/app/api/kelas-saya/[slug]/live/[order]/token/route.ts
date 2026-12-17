import { getControlState } from "@/lib/live/controls";
import { liveError, NO_STORE, requireOpenRoom } from "@/lib/live/gate";
import { createLiveTicket, participantId } from "@/lib/live/token";

/**
 * POST /api/kelas-saya/:slug/live/:order/token — no body.
 * A ticket for the lesson's live room, for an owner of the course, its teacher
 * or an admin, only while the room is open. Also used to renew a ticket, so
 * every rule is checked again at least every ten minutes.
 */
export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/kelas-saya/[slug]/live/[order]/token">,
) {
  const { slug, order } = await ctx.params;
  const now = Date.now();
  const gate = await requireOpenRoom(slug, order, now);
  if ("response" in gate) return gate.response;
  const { user, room } = gate;

  const state = await getControlState(room, participantId(user, room));
  if (state.removed) return liveError(403, "Pengajar mengeluarkanmu dari ruang ini.");

  const ticket = createLiveTicket(user, room, state.mutedAt, now);
  if (!ticket) {
    console.error("Live room unavailable: AGORA_APP_ID or AGORA_APP_CERTIFICATE is missing or malformed");
    return liveError(
      503,
      room.role === "admin"
        ? "Ruang live belum disiapkan. Isi AGORA_APP_ID dan AGORA_APP_CERTIFICATE di server."
        : "Ruang live sedang tidak tersedia. Coba lagi sebentar lagi.",
    );
  }
  return Response.json(ticket, { headers: NO_STORE });
}
