import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/** The full logo made for indigo backgrounds (LOGO/…-latar-indigo-gelap.png, at half size). */
const LOGO_SRC = "/brand/logo-gelap-lengkap.png";

/**
 * The logo is one picture, so each part is the same picture cut to its own
 * region (measured from the PNG's alpha, in % of 3424×1145). Cutting rather
 * than redrawing keeps the owner's artwork exactly as given.
 */
const PARTS = {
  belajar: "polygon(0 0, 55.49% 0, 55.49% 64.37%, 45.27% 64.37%, 45.27% 78.6%, 0 78.6%)",
  yuk: "polygon(55.49% 0, 88.79% 0, 88.79% 20.61%, 90.98% 20.61%, 90.98% 64.37%, 55.49% 64.37%)",
  bigStar: "polygon(88.79% 0, 100% 0, 100% 23.58%, 93.9% 23.58%, 93.9% 64.37%, 90.98% 64.37%, 90.98% 20.61%, 88.79% 20.61%)",
  smallStar: "polygon(93.9% 23.58%, 100% 23.58%, 100% 64.37%, 93.9% 64.37%)",
  swoosh: "polygon(45.27% 64.37%, 100% 64.37%, 100% 78.6%, 45.27% 78.6%)",
  subtitle: "polygon(0 78.6%, 100% 78.6%, 100% 100%, 0 100%)",
} as const;

type Part = keyof typeof PARTS;

function LogoPart({ part }: { part: Part }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- one cached file cut six ways; next/image adds nothing here
    <img
      src={LOGO_SRC}
      alt=""
      aria-hidden
      width={1712}
      height={572}
      decoding="async"
      fetchPriority="high"
      draggable={false}
      className={cn("auth-logo-part absolute inset-0 size-full select-none", `auth-logo-${part}`)}
      style={{ clipPath: PARTS[part] }}
    />
  );
}

/** The app icon (LOGO/…-ikon.png at 640px). Its tile spans 4.3% to 95.7% of the file. */
const ICON_SRC = "/brand/ikon.png";

/**
 * Sign-up mark: the icon drops in with a turn, a cream paper tile slides out
 * behind it like a sticker, then it tilts slowly in 3D while rings ripple out
 * and a light crosses its face.
 */
function IconMark() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="auth-icon-stage relative aspect-square w-32 sm:w-40 lg:w-52">
        <span aria-hidden className="auth-icon-ring absolute inset-[4.3%] rounded-[22%] border-2 border-paper/50" />
        <span
          aria-hidden
          className="auth-icon-ring absolute inset-[4.3%] rounded-[22%] border-2 border-[#c4b5fd]/60"
          style={{ animationDelay: "3.9s" }}
        />
        <span aria-hidden className="auth-icon-paper absolute inset-[4.3%] rounded-[22%] border-2 border-foreground bg-paper" />
        <div className="auth-icon-tilt relative size-full">
          <div role="img" aria-label="BelajarYuk!! Akademik" className="auth-icon relative size-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- also used as the sheen's mask */}
            <img
              src={ICON_SRC}
              alt=""
              width={640}
              height={640}
              fetchPriority="high"
              draggable={false}
              className="size-full select-none"
            />
            <span
              aria-hidden
              className="auth-logo-sheen absolute inset-0"
              style={{ maskImage: `url(${ICON_SRC})`, WebkitMaskImage: `url(${ICON_SRC})` }}
            />
          </div>
        </div>
      </div>
      <p className="auth-wordmark font-display text-3xl leading-none font-bold sm:text-4xl">
        BelajarYuk!! <span className="text-[#c4b5fd]">Akademik</span>
      </p>
    </div>
  );
}

/** Four-point star, the logo's own sparkle, scattered over the panel. */
function Twinkle({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" className={cn("auth-twinkle absolute", className)} style={style}>
      <path d="M12 0 C13 7 17 11 24 12 C17 13 13 17 12 24 C11 17 7 13 0 12 C7 11 11 7 12 0 Z" fill="currentColor" />
    </svg>
  );
}

/**
 * The indigo side of the sign-in pages, cut on a diagonal: the logo assembles
 * itself part by part (letters rise, "Yuk!!" lands, the swoosh is drawn, the
 * stars spin in), then a light passes over the letters now and then. CSS only
 * (globals.css, "Auth brand panel"); stills under reduced motion.
 */
export function AuthBrandPanel({
  tagline,
  mark = "logo",
}: {
  tagline: string;
  /** "logo": the full wordmark, assembled. "icon": the app icon alone (sign-up). */
  mark?: "logo" | "icon";
}) {
  return (
    <div className="auth-panel relative isolate overflow-hidden text-paper">
      {/* Two diagonal sheets: violet peeks out behind the indigo, like stacked paper. */}
      <div aria-hidden className="auth-sheet auth-sheet-back absolute inset-0 bg-violet" />
      <div
        aria-hidden
        className="auth-sheet auth-sheet-front absolute inset-0 bg-[linear-gradient(135deg,#4f46e5_0%,#5b3be0_55%,#6d28d9_100%)]"
      />

      <div className="auth-sheet-content relative z-10 flex h-full flex-col justify-center gap-5 px-6 pt-8 pb-24 sm:px-10 md:pr-[18%] md:pb-10 lg:px-14 lg:pr-[20%]">
        <div aria-hidden className="auth-light absolute top-1/2 left-[42%] -z-10 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        <Twinkle className="top-[12%] left-[10%] size-3 text-paper/70" style={{ "--d": "0s" } as CSSProperties} />
        <Twinkle className="top-[22%] left-[70%] size-2 text-[#c4b5fd]" style={{ "--d": "1.3s" } as CSSProperties} />
        <Twinkle className="bottom-[18%] left-[16%] size-2.5 text-[#c4b5fd]" style={{ "--d": "2.1s" } as CSSProperties} />
        <Twinkle className="bottom-[26%] left-[58%] size-3.5 text-paper/60 max-md:hidden" style={{ "--d": "0.7s" } as CSSProperties} />

        {mark === "icon" ? (
          <IconMark />
        ) : (
          <div className="auth-logo-float w-full max-w-[19rem] sm:max-w-[24rem] lg:max-w-[30rem]">
            <div
              role="img"
              aria-label="BelajarYuk!! Akademik"
              className="relative aspect-[3424/1145] w-full"
            >
              <LogoPart part="belajar" />
              <LogoPart part="yuk" />
              <LogoPart part="swoosh" />
              <LogoPart part="bigStar" />
              <LogoPart part="smallStar" />
              <LogoPart part="subtitle" />
              {/* Light passing over the letters only: the logo itself is the mask. */}
              <span
                aria-hidden
                className="auth-logo-sheen absolute inset-0"
                style={{ maskImage: `url(${LOGO_SRC})`, WebkitMaskImage: `url(${LOGO_SRC})` }}
              />
            </div>
          </div>
        )}

        <p className="auth-tagline max-w-sm text-base leading-relaxed text-paper/85 max-md:text-sm lg:text-lg">
          {tagline}
        </p>
      </div>
    </div>
  );
}
