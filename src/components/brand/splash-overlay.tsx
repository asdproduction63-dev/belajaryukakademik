"use client";

import { useEffect, useState } from "react";

/** Long enough for the light to run round the icon about twice (first visit)… */
const MIN_TRACE_MS = 2400;
/** …or for the icon to fill once (refresh). */
const MIN_FILL_MS = 1500;
/** Never hold the page longer than this, even if some asset is still loading. */
const MAX_SHOW_MS = 6000;
/** Longest exit: the circle opening (globals.css) plus the last part of the page rising in. */
const LEAVE_MS = 1300;

/**
 * Holds the splash until the page has loaded (and its animation has had its
 * minimum time), then fades it out. The CSS also fades it on its own after a few
 * seconds, so the page is never stuck behind it if JavaScript fails. While it
 * leaves, html[data-splash-phase="leave"] lets the page rise in behind it; the
 * flag is removed afterwards so dialogs opened later do not animate the same way.
 */
export function SplashOverlay({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"showing" | "leaving" | "gone">("showing");

  useEffect(() => {
    const minShow = document.documentElement.dataset.splash === "fill" ? MIN_FILL_MS : MIN_TRACE_MS;
    const started = performance.now();
    let timer = 0;
    const leave = () => {
      const wait = Math.max(0, minShow - (performance.now() - started));
      timer = window.setTimeout(() => setState("leaving"), wait);
    };
    const cap = window.setTimeout(() => setState("leaving"), MAX_SHOW_MS);

    if (document.readyState === "complete") leave();
    else window.addEventListener("load", leave, { once: true });

    return () => {
      window.removeEventListener("load", leave);
      window.clearTimeout(timer);
      window.clearTimeout(cap);
    };
  }, []);

  // Keyed on "has started leaving", so the flag outlives the splash itself.
  const left = state !== "showing";
  useEffect(() => {
    if (!left) return;
    const root = document.documentElement;
    root.dataset.splashPhase = "leave";
    const done = window.setTimeout(() => delete root.dataset.splashPhase, LEAVE_MS);
    return () => {
      window.clearTimeout(done);
      delete root.dataset.splashPhase;
    };
  }, [left]);

  if (state === "gone") return null;

  return (
    <div
      className={state === "leaving" ? "splash splash-leave" : "splash"}
      role="status"
      aria-label="Memuat BelajarYuk!! Akademik"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && event.animationName === "splash-out") {
          setState("gone");
        }
      }}
    >
      {children}
    </div>
  );
}
