import { getSessionUser } from "@/lib/auth/session";
import { findLiveRoom } from "@/lib/live/room";
import { createLiveTicket } from "@/lib/live/token";
import { routes } from "@/lib/routes";

const noStore = { "Cache-Control": "no-store" };

function fail(status: number, error: string, extra?: object) {
  return Response.json({ error, ...extra }, { status, headers: noStore });
}

/**
 * POST /api/kelas-saya/:slug/live/:order/token — no body.
 * A ticket for the lesson's live room, for an owner of the course or an admin,
 * only while the room is open. Checked again on every join.
 */
export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/kelas-saya/[slug]/live/[order]/token">,
) {
  const { slug, order } = await ctx.params;
  const user = await getSessionUser();
  if (!user) {
    return fail(401, "Masuk dulu untuk ikut sesi live", {
      signInUrl: routes.signInThen(routes.learn(slug)),
    });
  }

  const now = Date.now();
  const result = await findLiveRoom(user, slug, Number(order), now);
  if (!result.ok) {
    return result.reason === "no_access"
      ? fail(403, "Kelas ini tidak ada di Kelas Saya")
      : fail(404, "Ruang live tidak ditemukan");
  }
  const { room } = result;
  if (room.phase === "early") return fail(409, "Ruang live belum dibuka");
  if (room.phase === "ended") return fail(410, "Sesi live ini sudah selesai");

  const ticket = createLiveTicket(user, room, now);
  if (!ticket) {
    console.error("Live room unavailable: AGORA_APP_ID or AGORA_APP_CERTIFICATE is missing or malformed");
    return fail(
      503,
      room.isHost
        ? "Ruang live belum disiapkan. Isi AGORA_APP_ID dan AGORA_APP_CERTIFICATE di server."
        : "Ruang live sedang tidak tersedia. Coba lagi sebentar lagi.",
    );
  }
  return Response.json(ticket, { headers: noStore });
}
