import "server-only";

import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

import { findLiveRoom, type LiveRoom } from "./room";

export const NO_STORE = { "Cache-Control": "no-store" };

export function liveError(status: number, error: string, extra?: object) {
  return Response.json({ error, ...extra }, { status, headers: NO_STORE });
}

/** The check in front of every live endpoint: signed in, allowed in, and the room open. */
export async function requireOpenRoom(
  slug: string,
  order: string,
  now: number,
): Promise<{ user: SessionUser; room: LiveRoom } | { response: Response }> {
  const user = await getSessionUser();
  if (!user) {
    return {
      response: liveError(401, "Masuk dulu untuk ikut sesi live", {
        signInUrl: routes.signInThen(routes.learn(slug)),
      }),
    };
  }
  const result = await findLiveRoom(user, slug, Number(order), now);
  if (!result.ok) {
    return {
      response:
        result.reason === "no_access"
          ? liveError(403, "Akunmu tidak punya akses ke ruang live ini")
          : liveError(404, "Ruang live tidak ditemukan"),
    };
  }
  const { room } = result;
  if (room.phase === "early") return { response: liveError(409, "Ruang live belum dibuka") };
  if (room.phase === "ended") return { response: liveError(410, "Sesi live ini sudah selesai") };
  return { user, room };
}
