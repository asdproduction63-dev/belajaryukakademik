import { useId } from "react";

import { cn } from "@/lib/utils";

/**
 * The hand-drawn stroke under "Yuk!!" in the logo, put under one key word of a
 * page heading. It is the identity motif (DESIGN.md): one per heading, never more.
 */
export function Swoosh({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden
        viewBox="0 0 300 16"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.18em] left-[-2%] h-[0.32em] w-[104%]"
      >
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--swoosh-from, var(--primary))" />
            <stop offset="1" stopColor="var(--swoosh-to, var(--violet))" />
          </linearGradient>
        </defs>
        <path
          d="M5 12.5 C 70 5, 170 2.5, 295 5"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="5.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

/** The four-point sparkle of the logo. Brand mark only, never a feature icon. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <path
        d="M12 0 C 12.9 6.6 15.6 10.6 24 12 C 15.6 13.4 12.9 17.4 12 24 C 11.1 17.4 8.4 13.4 0 12 C 8.4 10.6 11.1 6.6 12 0 Z"
        fill="currentColor"
      />
    </svg>
  );
}
