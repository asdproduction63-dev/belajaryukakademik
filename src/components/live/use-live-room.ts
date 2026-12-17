"use client";

import type {
  IAgoraRTC,
  IAgoraRTCClient,
  ICameraVideoTrack,
  ILocalVideoTrack,
  IMicrophoneAudioTrack,
  IRemoteVideoTrack,
} from "agora-rtc-sdk-ng";
import { useCallback, useEffect, useRef, useState } from "react";

import { decodeParticipant, type Participant } from "@/lib/live/identity";
import type { LiveTicket } from "@/lib/live/token";

export type RemotePerson = Participant & {
  video: IRemoteVideoTrack | null;
  hasAudio: boolean;
};

export type RoomStatus = "idle" | "joining" | "joined" | "reconnecting" | "left";

export type RemovedPerson = { id: string; name: string };

/** A teacher's decision, as POST …/control takes it. */
export type ControlAction =
  | { action: "mute_all" }
  | { action: "mute" | "readmit"; id: string }
  | { action: "remove"; id: string; name: string };

/** Everything open for one visit; replaced on every join. */
type Session = {
  rtc: IAgoraRTC;
  client: IAgoraRTCClient;
  mic: IMicrophoneAudioTrack | null;
  camera: ICameraVideoTrack | null;
  screen: ILocalVideoTrack | null;
  closed: boolean;
  uid: string;
  /** See LiveTicket. */
  final: boolean;
  mutedAt: number;
  checking: boolean;
  renewing: boolean;
};

/**
 * How often people in the room ask what the teacher decided. A message through
 * Agora makes it immediate; this is what makes it certain.
 */
const CHECK_MS = 10_000;
/** Agora warns 30 seconds before a token ends: enough for three tries. */
const RENEW_TRIES = 3;
const RENEW_WAIT_MS = 7_000;

/** In the SDK but missing from its types (4.24). */
type Messenger = { sendStreamMessage?: (payload: string) => Promise<void> };

/** Asks everyone in the room to check now. It carries no decision itself. */
function nudge(client: IAgoraRTCClient) {
  const messenger = client as IAgoraRTCClient & Messenger;
  void messenger.sendStreamMessage?.("check").catch(() => {});
}

const OFFLINE = "Tidak bisa terhubung. Periksa internetmu lalu coba lagi.";

function errorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
}

/** Message for a failed camera, microphone or screen; null when the user just cancelled the screen picker. */
function deviceError(error: unknown, device: "Kamera" | "Mikrofon" | "Layar"): string | null {
  switch (errorCode(error)) {
    case "PERMISSION_DENIED":
      return device === "Layar"
        ? null
        : `${device} diblokir browser. Izinkan lewat ikon di samping alamat situs, lalu coba lagi.`;
    case "DEVICE_NOT_FOUND":
      return `${device} tidak ditemukan di perangkat ini.`;
    case "NOT_READABLE":
      return `${device} sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.`;
    case "NOT_SUPPORTED":
      return device === "Layar"
        ? "Browser ini tidak bisa berbagi layar. Pakai Chrome, Edge, atau Firefox di komputer."
        : `${device} tidak didukung browser ini.`;
    default:
      return `${device} tidak bisa dinyalakan. Coba lagi.`;
  }
}

function joinError(error: unknown, isHost: boolean): string {
  switch (errorCode(error)) {
    case "UID_CONFLICT":
      return disconnectMessage("UID_CONFLICT");
    // Agora answered but refused: wrong App ID or certificate, or a suspended project.
    case "CAN_NOT_GET_GATEWAY_SERVER":
    case "INVALID_VENDOR_KEY":
    case "DYNAMIC_KEY_TIMEOUT":
      return isHost
        ? "Agora menolak sambungan. Periksa App ID, App Certificate, dan status project di Agora Console."
        : "Ruang live sedang tidak tersedia. Coba lagi sebentar lagi.";
    default:
      return OFFLINE;
  }
}

function disconnectMessage(reason: string | undefined, final = false): string {
  switch (reason) {
    case "TOKEN_EXPIRE":
      if (final) return "Waktu sesi live sudah habis.";
      return "Sambungan ke ruang live terputus. Masuk lagi untuk melanjutkan.";
    case "UID_BANNED":
    case "UID_CONFLICT":
      return "Akunmu masuk ke ruang ini dari tab atau perangkat lain.";
    default:
      return "Sambungan ke ruang live terputus. Masuk lagi untuk melanjutkan.";
  }
}

function closeTracks(session: Session) {
  for (const track of [session.mic, session.camera, session.screen]) track?.close();
  session.mic = session.camera = session.screen = null;
}

/**
 * The connection to one Agora room: joining, remote people, and the user's own
 * microphone, camera and screen. Nothing is captured until the user turns it on.
 */
export function useLiveRoom(apiUrl: string, isHost: boolean) {
  const [status, setStatus] = useState<RoomStatus>("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const [self, setSelf] = useState<Participant | null>(null);
  const [people, setPeople] = useState<RemotePerson[]>([]);
  const [micOn, setMicOn] = useState(false);
  const [cameraTrack, setCameraTrack] = useState<ILocalVideoTrack | null>(null);
  const [screenTrack, setScreenTrack] = useState<ILocalVideoTrack | null>(null);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removedPeople, setRemovedPeople] = useState<RemovedPerson[]>([]);
  const [moderating, setModerating] = useState(false);

  const sessionRef = useRef<Session | null>(null);
  const busyRef = useRef(false);
  /** Goes up on every join and on unmount, so a slow join can tell it is stale. */
  const visitRef = useRef(0);

  const close = useCallback(async (session: Session) => {
    if (session.closed) return;
    session.closed = true;
    if (sessionRef.current === session) sessionRef.current = null;
    session.client.removeAllListeners();
    closeTracks(session);
    await session.client.leave().catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      visitRef.current += 1;
      if (sessionRef.current) void close(sessionRef.current);
    };
  }, [close]);

  const finish = useCallback(
    (session: Session, message: string | null) => {
      void close(session);
      setPeople([]);
      setSelf(null);
      setMicOn(false);
      setCameraTrack(null);
      setScreenTrack(null);
      setSoundBlocked(false);
      setNotice(message);
      setStatus("left");
    },
    [close],
  );

  /** Applies what the teacher decided about this person; teachers get the list of removed people. */
  const check = useCallback(
    async (session: Session) => {
      if (session.closed || session.checking) return;
      session.checking = true;
      try {
        const response = await fetch(`${apiUrl}/control`, { cache: "no-store" });
        const body = (await response.json().catch(() => ({}))) as {
          removed?: boolean;
          mutedAt?: number | null;
          removedPeople?: RemovedPerson[];
          error?: string;
        };
        if (session.closed) return;
        if (response.status >= 400 && response.status < 500) {
          finish(session, body.error ?? disconnectMessage(undefined));
          return;
        }
        if (!response.ok) return;
        if (body.removed) {
          finish(session, "Pengajar mengeluarkanmu dari ruang ini.");
          return;
        }
        if (body.removedPeople) setRemovedPeople(body.removedPeople);
        // While a device is changing, the next check applies it.
        if (!body.mutedAt || body.mutedAt <= session.mutedAt || busyRef.current) return;
        session.mutedAt = body.mutedAt;
        const { mic } = session;
        if (!mic || mic.muted) return;
        busyRef.current = true;
        try {
          await mic.setMuted(true);
        } finally {
          busyRef.current = false;
        }
        if (session.closed) return;
        setMicOn(false);
        setNotice("Pengajar mematikan mikrofonmu. Kamu bisa menyalakannya lagi saat diminta bicara.");
      } catch {
        // Offline: the next check tries again.
      } finally {
        session.checking = false;
      }
    },
    [apiUrl, finish],
  );

  /** A new token before the old one ends; the server refuses it to whoever lost access. */
  const renew = useCallback(
    async (session: Session) => {
      if (session.final || session.renewing) return;
      session.renewing = true;
      try {
        for (let attempt = 0; attempt < RENEW_TRIES && !session.closed; attempt++) {
          if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RENEW_WAIT_MS));
          try {
            const response = await fetch(`${apiUrl}/token`, { method: "POST" });
            const body = (await response.json().catch(() => ({}))) as Partial<LiveTicket> & { error?: string };
            if (session.closed) return;
            if (response.status >= 400 && response.status < 500) {
              finish(session, body.error ?? disconnectMessage(undefined));
              return;
            }
            if (!response.ok || !body.token) continue;
            if (body.uid !== session.uid) {
              // Renamed, or became a teacher: the token belongs to the new identity.
              finish(session, "Data akunmu berubah. Masuk lagi untuk melanjutkan.");
              return;
            }
            await session.client.renewToken(body.token);
            session.final = body.final ?? false;
            return;
          } catch {
            // Offline: try again while the old token lasts.
          }
        }
      } finally {
        session.renewing = false;
      }
    },
    [apiUrl, finish],
  );

  useEffect(() => {
    if (!self) return;
    const tick = () => {
      if (sessionRef.current) void check(sessionRef.current);
    };
    tick();
    const timer = setInterval(tick, CHECK_MS);
    return () => clearInterval(timer);
  }, [self, check]);

  const join = useCallback(async () => {
    if (sessionRef.current || busyRef.current) return;
    busyRef.current = true;
    const visit = ++visitRef.current;
    const stale = () => visitRef.current !== visit;
    setStatus("joining");
    setNotice(null);
    let session: Session | null = null;
    try {
      const response = await fetch(`${apiUrl}/token`, { method: "POST" });
      const body = (await response.json().catch(() => ({}))) as Partial<LiveTicket> & { error?: string };
      if (stale()) return;
      if (!response.ok || !body.appId || !body.channel || !body.uid || !body.token) {
        setNotice(body.error ?? "Gagal masuk ruang. Coba lagi sebentar lagi.");
        setStatus("idle");
        return;
      }

      // Large and browser-only: loaded when someone really joins.
      const { default: rtc } = await import("agora-rtc-sdk-ng");
      if (stale()) return;
      rtc.setLogLevel(3);
      if (!rtc.checkSystemRequirements()) {
        setNotice("Browser ini belum mendukung panggilan video. Pakai Chrome, Edge, Firefox, atau Safari versi terbaru.");
        setStatus("idle");
        return;
      }
      const client = rtc.createClient({ mode: "rtc", codec: "vp8" });
      const current: Session = {
        rtc,
        client,
        mic: null,
        camera: null,
        screen: null,
        closed: false,
        uid: body.uid,
        final: body.final ?? false,
        mutedAt: body.mutedAt ?? 0,
        checking: false,
        renewing: false,
      };
      session = current;
      sessionRef.current = current;

      const refresh = () => {
        if (current.closed) return;
        setPeople(
          client.remoteUsers.map((user) => ({
            ...decodeParticipant(String(user.uid)),
            video: user.videoTrack ?? null,
            hasAudio: user.hasAudio,
          })),
        );
      };
      client.on("user-joined", refresh);
      client.on("user-left", refresh);
      client.on("user-unpublished", refresh);
      client.on("user-published", async (user, mediaType) => {
        if (mediaType === "datachannel") return;
        try {
          await client.subscribe(user, mediaType);
          if (current.closed) return;
          if (mediaType === "audio") user.audioTrack?.play();
        } catch {
          // They turned it off again, or left, before the subscription finished.
        }
        refresh();
      });
      client.on("connection-state-change", (state, _previous, reason) => {
        if (current.closed) return;
        if (state === "RECONNECTING") setStatus("reconnecting");
        if (state === "CONNECTED") setStatus("joined");
        if (state === "DISCONNECTED" && reason !== "LEAVE") finish(current, disconnectMessage(reason, current.final));
      });
      client.on("token-privilege-will-expire", () => void renew(current));
      client.on("token-privilege-did-expire", () =>
        finish(current, disconnectMessage("TOKEN_EXPIRE", current.final)),
      );
      client.on("stream-message", (uid) => {
        if (decodeParticipant(String(uid)).isHost) void check(current);
      });
      rtc.onAutoplayFailed = () => setSoundBlocked(true);

      await client.join(body.appId, body.channel, body.token, body.uid);
      if (stale() || current.closed) {
        await close(current);
        return;
      }
      setSelf(decodeParticipant(body.uid));
      setStatus("joined");
      refresh();
    } catch (error) {
      if (session) await close(session);
      if (stale()) return;
      setNotice(joinError(error, isHost));
      setStatus("idle");
    } finally {
      busyRef.current = false;
    }
  }, [apiUrl, isHost, close, finish, check, renew]);

  const leave = useCallback(() => {
    if (sessionRef.current) finish(sessionRef.current, null);
  }, [finish]);

  /** One device change at a time: overlapping publish calls leave tracks in a mixed state. */
  const change = useCallback(
    async (device: "Kamera" | "Mikrofon" | "Layar", action: (session: Session) => Promise<void>) => {
      const session = sessionRef.current;
      if (!session || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setNotice(null);
      try {
        await action(session);
      } catch (error) {
        if (!session.closed) setNotice(deviceError(error, device));
      } finally {
        // A device that opened after the room was closed must not stay on.
        if (session.closed) closeTracks(session);
        busyRef.current = false;
        setBusy(false);
      }
    },
    [],
  );

  const toggleMic = useCallback(
    () =>
      change("Mikrofon", async (session) => {
        if (session.mic) {
          const { mic } = session;
          await mic.setMuted(!mic.muted);
          if (!session.closed) setMicOn(!mic.muted);
          return;
        }
        const mic = await session.rtc.createMicrophoneAudioTrack({ encoderConfig: "speech_standard" });
        session.mic = mic;
        if (session.closed) return;
        try {
          await session.client.publish(mic);
        } catch (error) {
          mic.close();
          session.mic = null;
          throw error;
        }
        if (!session.closed) setMicOn(true);
      }),
    [change],
  );

  const stopCamera = useCallback(async (session: Session) => {
    const { camera } = session;
    if (!camera) return;
    session.camera = null;
    setCameraTrack(null);
    // Closing also switches the camera light off.
    camera.close();
    await session.client.unpublish(camera);
  }, []);

  const toggleCamera = useCallback(
    () =>
      change("Kamera", async (session) => {
        if (session.camera) return stopCamera(session);
        // Students are small tiles: a low resolution saves their data and Agora cost.
        const camera = await session.rtc.createCameraVideoTrack({
          encoderConfig: isHost ? "480p_1" : "240p_1",
        });
        session.camera = camera;
        if (session.closed) return;
        try {
          await session.client.publish(camera);
        } catch (error) {
          camera.close();
          session.camera = null;
          throw error;
        }
        if (!session.closed) setCameraTrack(camera);
      }),
    [change, isHost, stopCamera],
  );

  const stopScreen = useCallback(async (session: Session) => {
    const { screen } = session;
    if (!screen) return;
    session.screen = null;
    setScreenTrack(null);
    screen.close();
    await session.client.unpublish(screen);
  }, []);

  /** The screen takes the camera's place: an Agora client sends one video at a time. */
  const toggleScreen = useCallback(
    () =>
      change("Layar", async (session) => {
        if (session.screen) return stopScreen(session);
        const screen = await session.rtc.createScreenVideoTrack(
          { encoderConfig: "720p_1", optimizationMode: "detail" },
          "disable",
        );
        session.screen = screen;
        if (session.closed) return;
        try {
          await stopCamera(session);
          await session.client.publish(screen);
        } catch (error) {
          screen.close();
          session.screen = null;
          throw error;
        }
        if (session.closed) return;
        setScreenTrack(screen);
        // Stopped from the browser's own "stop sharing" bar.
        screen.on("track-ended", () => {
          if (!session.closed) void stopScreen(session).catch(() => {});
        });
      }),
    [change, stopCamera, stopScreen],
  );

  /** Teachers only (the server checks). Resolves true when the decision was saved. */
  const moderate = useCallback(
    async (action: ControlAction): Promise<boolean> => {
      const session = sessionRef.current;
      if (!session) return false;
      setModerating(true);
      setNotice(null);
      try {
        const response = await fetch(`${apiUrl}/control`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(action),
        });
        const body = (await response.json().catch(() => ({}))) as {
          removedPeople?: RemovedPerson[];
          error?: string;
        };
        if (!response.ok) {
          setNotice(body.error ?? "Perintah gagal disimpan. Coba lagi.");
          return false;
        }
        if (body.removedPeople) setRemovedPeople(body.removedPeople);
        if (!session.closed) nudge(session.client);
        return true;
      } catch {
        setNotice(OFFLINE);
        return false;
      } finally {
        setModerating(false);
      }
    },
    [apiUrl],
  );

  const resumeSound = useCallback(() => {
    for (const user of sessionRef.current?.client.remoteUsers ?? []) user.audioTrack?.play();
    setSoundBlocked(false);
  }, []);

  return {
    status, notice, self, people, micOn, cameraTrack, screenTrack, soundBlocked, busy,
    removedPeople, moderating, moderate,
    join, leave, toggleMic, toggleCamera, toggleScreen, resumeSound,
  };
}
