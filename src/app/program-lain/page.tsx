import { MapPin, MessageCircle, MonitorPlay } from "lucide-react";
import type { Metadata } from "next";

import { Swoosh } from "@/components/brand/swoosh";
import { buttonVariants } from "@/components/ui/button";
import {
  OTHER_PROGRAMS,
  PROGRAMS_ARE_DRAFT,
  isFilled,
  usableSignupUrl,
  whatsappUrl,
  type OtherProgram,
  type ProgramMode,
} from "@/lib/programs";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Program BelajarYuk!! lainnya",
  description:
    "BelajarYuk!! Agama dan BelajarYuk!! Tahsin & Tahfidz, tersedia offline dan online.",
};

/** Each program keeps one color of the palette, like the levels do. */
const TONE: Record<string, { tint: string; ink: string; solid: string }> = {
  agama: { tint: "bg-[#efe6f9]", ink: "text-[#4c1d95]", solid: "bg-violet text-paper" },
  "tahsin-tahfidz": { tint: "bg-[#fdebc4]", ink: "text-[#7a4a00]", solid: "bg-kunyit text-kunyit-foreground" },
};

/**
 * Promotion of the other BelajarYuk!! programs. Every fact the owner has not
 * given yet stays a visible placeholder (src/lib/programs.ts), and no button
 * points anywhere until its link is real.
 */
export default function OtherProgramsPage() {
  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-8 sm:pt-14 sm:pb-12">
        {PROGRAMS_ARE_DRAFT && (
          <p
            role="note"
            className="mb-6 rounded-2xl border-2 border-dashed border-destructive/50 bg-paper px-4 py-3 text-sm font-medium text-destructive"
          >
            Draf: bagian bertanda kurung siku (alamat, jadwal, biaya, kontak, link
            daftar) belum diisi. Lengkapi di src/lib/programs.ts sebelum halaman ini
            dibagikan.
          </p>
        )}
        <h1 className="max-w-3xl text-[2.2rem] leading-[1.05] font-bold text-balance sm:text-5xl">
          BelajarYuk!! juga ada untuk <Swoosh>ngaji</Swoosh> dan belajar agama.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Selain kelas sekolah SD sampai SMA, ada dua program lain. Keduanya bisa
          diikuti offline di tempat belajar, atau online dari rumah.
        </p>
        <nav aria-label="Program" className="mt-6 flex flex-wrap gap-2">
          {OTHER_PROGRAMS.map((program) => (
            <a
              key={program.id}
              href={`#${program.id}`}
              className={buttonVariants({ variant: "outline", className: "h-11 px-4" })}
            >
              {program.name}
            </a>
          ))}
        </nav>
      </section>

      {OTHER_PROGRAMS.map((program, index) => (
        <ProgramSection key={program.id} program={program} flip={index % 2 === 1} />
      ))}
    </main>
  );
}

function ProgramSection({ program, flip }: { program: OtherProgram; flip: boolean }) {
  const tone = TONE[program.id] ?? TONE.agama;
  const signup = usableSignupUrl(program.signupUrl);
  const chat = whatsappUrl(program.whatsapp, program.name);

  return (
    <section
      id={program.id}
      aria-labelledby={`${program.id}-heading`}
      className={cn("scroll-mt-20 border-t-2 border-foreground/10", flip ? "bg-background" : "bg-paper")}
    >
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className={cn("flex flex-col gap-5", flip && "lg:order-2")}>
          <div className={cn("flex aspect-[16/9] items-center justify-center rounded-2xl border-2 border-foreground p-6", tone.tint, tone.ink)}>
            <ProgramArt id={program.id} />
          </div>
          <div>
            <h2 id={`${program.id}-heading`} className="text-3xl leading-tight font-bold sm:text-4xl">
              {program.name}
            </h2>
            <p className="mt-2 text-lg leading-relaxed text-muted-foreground">{program.summary}</p>
          </div>
        </div>

        <div className={cn("flex flex-col gap-6", flip && "lg:order-1")}>
          <div>
            <h3 className="font-display text-xl font-semibold">Yang dipelajari</h3>
            <ul className="mt-2 flex flex-col gap-1.5">
              {program.learn.map((item) => (
                <li key={item} className="flex gap-2 leading-relaxed">
                  <span aria-hidden className={cn("mt-2.5 size-2 shrink-0 rounded-full", tone.solid)} />
                  <Value value={item} />
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ModeCard title="Offline" icon={<MapPin aria-hidden className="size-5" />} mode={program.offline} placeLabel="Tempat" />
            <ModeCard title="Online" icon={<MonitorPlay aria-hidden className="size-5" />} mode={program.online} placeLabel="Lewat" />
          </div>

          <p className="text-lg">
            <span className="font-semibold">Biaya:</span> <Value value={program.fee} />
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            {signup && (
              <a
                href={signup}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ className: "h-12 px-5 text-base" })}
              >
                Daftar {program.name.replace("BelajarYuk!! ", "")}
                <span className="sr-only"> (tab baru)</span>
              </a>
            )}
            {chat && (
              <a
                href={chat}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", className: "h-12 px-5 text-base" })}
              >
                <MessageCircle aria-hidden />
                Tanya lewat WhatsApp
                <span className="sr-only"> (tab baru)</span>
              </a>
            )}
            {!signup && !chat && (
              <p className="rounded-xl border-2 border-dashed border-foreground/20 px-4 py-3 text-sm text-muted-foreground">
                Tombol daftar dan WhatsApp muncul di sini setelah{" "}
                <Value value={program.signupUrl} /> dan <Value value={program.whatsapp} /> diisi.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ModeCard({
  title,
  icon,
  mode,
  placeLabel,
}: {
  title: string;
  icon: React.ReactNode;
  mode: ProgramMode;
  placeLabel: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border-2 border-foreground/12 bg-card p-4">
      <p className="flex items-center gap-2 font-display text-lg font-semibold">
        {icon}
        {title}
      </p>
      <dl className="flex flex-col gap-1.5 text-sm">
        <div>
          <dt className="text-muted-foreground">{placeLabel}</dt>
          <dd className="font-medium">
            <Value value={mode.place} />
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Jadwal</dt>
          <dd className="font-medium">
            <Value value={mode.schedule} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** A fact as given, or its placeholder marked so nobody mistakes it for real. */
function Value({ value }: { value: string }) {
  if (isFilled(value)) return <>{value}</>;
  return (
    <mark className="rounded bg-destructive/10 px-1 font-mono text-[0.85em] text-destructive">
      {value}
    </mark>
  );
}

const STROKE = {
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Drawn in the same hand as the course covers (SubjectArt). */
function ProgramArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 160 90" aria-hidden focusable="false" className="subject-art h-full max-h-56 w-full">
      {id === "tahsin-tahfidz" ? (
        <>
          {/* An open mushaf resting on a rehal. */}
          <g className="art-piece" style={{ "--i": 0 } as React.CSSProperties}>
            <path d="M48 84 L112 46 M112 84 L48 46" fill="none" {...STROKE} strokeWidth={4} />
          </g>
          <g className="art-piece" style={{ "--i": 1 } as React.CSSProperties}>
            <path d="M80 30 C66 22 50 22 36 26 V58 C50 54 66 54 80 62 Z" className="fill-paper" {...STROKE} />
            <path d="M80 30 C94 22 110 22 124 26 V58 C110 54 94 54 80 62 Z" className="fill-paper" {...STROKE} />
            <path d="M46 36 h24 M46 44 h24 M90 36 h24 M90 44 h24" {...STROKE} strokeWidth={2} />
          </g>
          <g className="art-piece" style={{ "--i": 2 } as React.CSSProperties}>
            <path d="M132 14 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="currentColor" />
          </g>
        </>
      ) : (
        <>
          {/* A dome with its crescent, and lanterns. */}
          <g className="art-piece" style={{ "--i": 0 } as React.CSSProperties}>
            <path d="M44 84 V56 C44 38 62 30 80 22 C98 30 116 38 116 56 V84 Z" className="fill-paper" {...STROKE} />
            <path d="M70 84 V66 q10 -10 20 0 V84" fill="none" {...STROKE} />
            <path d="M80 22 V12" {...STROKE} />
            <path d="M84 4 a6 6 0 1 0 0 10 a5 5 0 1 1 0 -10 Z" fill="currentColor" />
          </g>
          <g className="art-piece" style={{ "--i": 1 } as React.CSSProperties}>
            <path d="M22 10 V22 M138 10 V22" {...STROKE} strokeWidth={2} />
            <path d="M16 22 h12 l-2 16 h-8 Z M132 22 h12 l-2 16 h-8 Z" className="fill-paper" {...STROKE} strokeWidth={2} />
          </g>
        </>
      )}
    </svg>
  );
}
