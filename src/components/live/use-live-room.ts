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

/** Everything open for one visit; replaced on every join. */
type Session = {
  rtc: IAgoraRTC;
  client: IAgoraRTCClient;
  mic: IMicrophoneAudioTrack | null;
  camera: ICameraVideoTrack | null;
  screen: ILocalVideoTrack | null;
  closed: boolean;
};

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

function disconnectMessage(reason: string | undefined): string {
  switch (reason) {
    case "TOKEN_EXPIRE":
      return "Waktu sesi live sudah habis.";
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
export function useLiveRoom(tokenUrl: string, isHost: boolean) {
  const [status, setStatus] = useState<RoomStatus>("idle");
  const [notice, setNotice] = useState<string | null>(null);
  const [self, setSelf] = useState<Participant | null>(null);
  const [people, setPeople] = useState<RemotePerson[]>([]);
  const [micOn, setMicOn] = useState(false);
  const [cameraTrack, setCameraTrack] = useState<ILocalVideoTrack | null>(null);
  const [screenTrack, setScreenTrack] = useState<ILocalVideoTrack | null>(null);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [busy, setBusy] = useState(false);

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

  const join = useCallback(async () => {
    if (sessionRef.current || busyRef.current) return;
    busyRef.current = true;
    const visit = ++visitRef.current;
    const stale = () => visitRef.current !== visit;
    setStatus("joining");
    setNotice(null);
    let session: Session | null = null;
    try {
      const response = await fetch(tokenUrl, { method: "POST" });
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
      const current: Session = { rtc, client, mic: null, camera: null, screen: null, closed: false };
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
        if (state === "DISCONNECTED" && reason !== "LEAVE") finish(current, disconnectMessage(reason));
      });
      client.on("token-privilege-did-expire", () => finish(current, disconnectMessage("TOKEN_EXPIRE")));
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
  }, [tokenUrl, isHost, close, finish]);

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

  const resumeSound = useCallback(() => {
    for (const user of sessionRef.current?.client.remoteUsers ?? []) user.audioTrack?.play();
    setSoundBlocked(false);
  }, []);

  return {
    status, notice, self, people, micOn, cameraTrack, screenTrack, soundBlocked, busy,
    join, leave, toggleMic, toggleCamera, toggleScreen, resumeSound,
  };
}
