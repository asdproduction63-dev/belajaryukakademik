import { SplashOverlay } from "./splash-overlay";

/*
 * Runs before the first paint and picks the splash: the first visit in a tab
 * gets the running light ("trace"); a refresh in the same tab gets the shorter
 * fill (sessionStorage remembers the first one).
 */
const MODE_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("by-splash")){d.dataset.splash="fill"}else{sessionStorage.setItem("by-splash","1");d.dataset.splash="trace"}}catch(e){}`;

/*
 * Outlines of the By icon (public/brand/ikon.png), traced on its 640×640 grid:
 * the rounded square, the B and its counter, the y, the swoosh and the star.
 */
const OUTLINES = [
  { d: "M148 28H492A120 120 0 0 1 612 148V492A120 120 0 0 1 492 612H148A120 120 0 0 1 28 492V148A120 120 0 0 1 148 28Z", delay: "0s" },
  { d: "M167 228H265C297 228 311 244 311 280C311 298 307 310 303 318C312 328 317 342 317 362C317 400 292 428 262 428H167Q155 428 155 416V240Q155 228 167 228Z", delay: "-0.4s" },
  { d: "M207 281H250Q259 281 259 291V295Q259 304 250 304H232Q224 304 224 312V336Q224 344 232 344H254Q265 344 265 356V366Q265 375 255 375H207Z", delay: "-1.1s" },
  { d: "M332 336A25 25 0 0 1 371 306L419 363L437 311A27 27 0 0 1 489 329L434 490A27 27 0 0 1 382 472L401 421Z", delay: "-0.8s" },
  { d: "M168 498Q262 479 472 482", delay: "-1.4s" },
  { d: "M488 137Q492 161 514 165Q492 169 488 193Q484 169 462 165Q484 161 488 137Z", delay: "-0.2s" },
];

/**
 * Opening screen. First visit: the faint outline of the By icon, with a streak
 * of light running round every line, over and over, until the page is ready.
 * Refresh: the same outline fills with the icon from the bottom up, a line of
 * light riding on the surface. Lives in the root layout, so client-side navigation does
 * not show it again.
 */
export function SplashScreen() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      <SplashOverlay>
        <svg viewBox="0 0 640 640" aria-hidden className="splash-mark">
          <g className="splash-base">
            {OUTLINES.map(({ d }) => (
              <path key={d} d={d} />
            ))}
          </g>
          <g className="splash-light">
            {OUTLINES.map(({ d, delay }) => (
              <path key={d} d={d} pathLength={100} style={{ animationDelay: delay }} />
            ))}
          </g>
        </svg>
        <div aria-hidden className="splash-fill">
          {/* eslint-disable-next-line @next/next/no-img-element -- 10 KB, shown before React; no optimizer round-trip */}
          <img src="/brand/ikon-isi.webp" alt="" width={416} height={416} className="splash-fill-icon" />
          <div className="splash-fill-surface" />
        </div>
      </SplashOverlay>
    </>
  );
}
