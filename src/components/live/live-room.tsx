"use client";

import type { ILocalVideoTrack, IRemoteVideoTrack } from "agora-rtc-sdk-ng";
import {
  Loader2,
  LogOut,
  Mic,
  MicOff,
  MonitorUp,
  MonitorX,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useLiveRoom } from "./use-live-room";

type TileData = {
  uid: string;
  name: string;
  isHost: boolean;
  isSelf: boolean;
  video: ILocalVideoTrack | IRemoteVideoTrack | null;
  hasAudio: boolean;
  /** Own camera only: seen as in a mirror. A shared screen never is. */
  mirror: boolean;
};

/** The video call itself: a door to walk through first, then the teacher on stage and everyone else below. */
export function LiveRoomView({ tokenUrl, isHost }: { tokenUrl: string; isHost: boolean }) {
  const room = useLiveRoom(tokenUrl, isHost);
  const { status, notice, self, people, micOn, cameraTrack, screenTrack } = room;

  if (!self || status === "idle" || status === "joining" || status === "left") {
    const joining = status === "joining";
    return (
      <section className="flex flex-col items-center gap-3 rounded-2xl border-2 border-foreground/10 bg-paper px-6 py-12 text-center">
        <h2 className="text-xl font-bold">{status === "left" ? "Kamu sudah keluar dari ruang" : "Ruang sudah dibuka"}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          {isHost
            ? "Kamu masuk sebagai pengajar. "
            : "Nama akunmu terlihat oleh peserta lain. "}
          Kamera dan mikrofon mati saat masuk; nyalakan sendiri setelah di dalam.
        </p>
        {notice && (
          <p role="alert" className="max-w-md text-sm font-medium text-destructive">
            {notice}
          </p>
        )}
        <Button type="button" size="lg" onClick={room.join} disabled={joining} className="mt-2 w-full max-w-xs">
          {joining ? <Loader2 aria-hidden className="animate-spin" /> : <Video aria-hidden />}
          {joining ? "Menghubungkan…" : status === "left" ? "Masuk lagi" : "Masuk ruang"}
        </Button>
      </section>
    );
  }

  const tiles: TileData[] = [
    {
      ...self,
      isSelf: true,
      video: screenTrack ?? cameraTrack,
      hasAudio: micOn,
      mirror: !screenTrack,
    },
    ...people.map((person) => ({ ...person, isSelf: false, mirror: false })),
  ];
  // With two admins in the room, the one showing video takes the stage.
  const stage = tiles.find((tile) => tile.isHost && tile.video) ?? tiles.find((tile) => tile.isHost);
  const others = tiles.filter((tile) => tile !== stage);

  return (
    <section aria-label="Ruang live" className="flex flex-col gap-3">
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {status === "reconnecting" ? "Sambungan terputus, sedang menyambung lagi…" : `${tiles.length} orang di ruang`}
      </p>

      {stage ? (
        <Tile tile={stage} stage />
      ) : (
        <p className="flex aspect-video items-center justify-center rounded-2xl bg-foreground px-6 text-center text-paper">
          Pengajar belum masuk. Tunggu sebentar, ya.
        </p>
      )}

      {others.length > 0 && (
        <ul aria-label="Peserta" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {others.map((tile) => (
            <li key={tile.uid}>
              <Tile tile={tile} />
            </li>
          ))}
        </ul>
      )}

      {/* Stays in reach while the participant list scrolls. */}
      <div className="sticky bottom-3 z-10 flex flex-col gap-2 rounded-2xl border-2 border-foreground bg-paper p-2">
        {notice && (
          <p role="alert" className="px-2 pt-1 text-sm font-medium text-destructive">
            {notice}
          </p>
        )}
        {room.soundBlocked && (
          <Button type="button" variant="secondary" onClick={room.resumeSound}>
            <Volume2 aria-hidden />
            Nyalakan suara peserta
          </Button>
        )}
        <div role="group" aria-label="Kontrol ruang" className="flex flex-wrap items-center justify-center gap-2">
          <Control on={micOn} disabled={room.busy} onClick={room.toggleMic} label="Mikrofon" icon={micOn ? Mic : MicOff} />
          <Control
            on={cameraTrack !== null}
            disabled={room.busy || screenTrack !== null}
            onClick={room.toggleCamera}
            label="Kamera"
            icon={cameraTrack ? Video : VideoOff}
          />
          {isHost && (
            <Control
              on={screenTrack !== null}
              disabled={room.busy}
              onClick={room.toggleScreen}
              label="Bagikan layar"
              icon={screenTrack ? MonitorX : MonitorUp}
            />
          )}
          <Button type="button" variant="destructive" onClick={room.leave} aria-label="Keluar dari ruang" className="h-11">
            <LogOut aria-hidden />
            <span className="max-sm:sr-only">Keluar</span>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Control({
  on,
  label,
  icon: Icon,
  onClick,
  disabled,
}: {
  on: boolean;
  label: string;
  icon: typeof Mic;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <Button
      type="button"
      variant={on ? "default" : "outline"}
      aria-pressed={on}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="h-11"
    >
      <Icon aria-hidden />
      <span className="max-sm:sr-only">{label}</span>
    </Button>
  );
}

function Tile({ tile, stage = false }: { tile: TileData; stage?: boolean }) {
  const { name, isHost, isSelf, video, hasAudio, mirror } = tile;
  const MicIcon = hasAudio ? Mic : MicOff;
  return (
    <div className={cn("relative aspect-video overflow-hidden bg-foreground text-paper", stage ? "rounded-2xl" : "rounded-xl")}>
      {video ? (
        // The whole picture on stage, since it may be a shared screen.
        <VideoSurface track={video} fit={stage ? "contain" : "cover"} mirror={mirror} />
      ) : (
        <span aria-hidden className={cn("absolute inset-0 flex items-center justify-center font-bold", stage ? "text-6xl" : "text-3xl")}>
          {(Array.from(name)[0] ?? "?").toUpperCase()}
        </span>
      )}
      <p className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-md bg-foreground/85 px-2 py-1 text-xs font-medium">
        <MicIcon aria-hidden className="size-3.5 shrink-0" />
        <span className="truncate">
          {name}
          {isSelf && " (kamu)"}
          {isHost && " · Pengajar"}
        </span>
        <span className="sr-only">{hasAudio ? ", mikrofon menyala" : ", mikrofon mati"}</span>
      </p>
    </div>
  );
}

function VideoSurface({
  track,
  fit,
  mirror,
}: {
  track: ILocalVideoTrack | IRemoteVideoTrack;
  fit: "contain" | "cover";
  mirror: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    track.play(ref.current, { fit, mirror });
    return () => track.stop();
  }, [track, fit, mirror]);
  return <div ref={ref} className="absolute inset-0" />;
}
