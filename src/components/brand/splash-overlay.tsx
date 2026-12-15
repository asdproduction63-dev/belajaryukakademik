"use client";

import { useEffect, useState } from "react";

/** Long enough for the light to run round the icon about twice (first visit)… */
const MIN_TRACE_MS = 2400;
/** …or for the icon to fill once (refresh). */
const MIN_FILL_MS = 1500;
/** Never hold the page longer than this, even if some asset is still loading. */
const MAX_SHOW_MS = 6000;

/**
 * Holds the splash until the page has loaded (and its animation has had its
 * minimum time), then fades it out. The CSS also fades it on its own after a few
 * seconds, so the page is never stuck behind it if JavaScript fails.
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
