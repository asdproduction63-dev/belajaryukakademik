import type { Level } from "@/lib/courses/types";
import { cn } from "@/lib/utils";

/**
 * Each level takes one color of the palette (DESIGN.md), so a parent scanning
 * the catalog finds "SMP" by color before reading: SD kunyit, SMP violet, SMA indigo.
 */
export const LEVEL_STYLE: Record<Level, { solid: string; tint: string; ink: string; sheet: string }> = {
  SD: { solid: "bg-kunyit text-kunyit-foreground", tint: "bg-[#fdebc4]", ink: "text-[#7a4a00]", sheet: "shadow-[5px_5px_0_0_var(--kunyit)] hover:shadow-[8px_8px_0_0_var(--kunyit)]" },
  SMP: { solid: "bg-violet text-paper", tint: "bg-[#efe6f9]", ink: "text-[#4c1d95]", sheet: "shadow-[5px_5px_0_0_var(--violet)] hover:shadow-[8px_8px_0_0_var(--violet)]" },
  SMA: { solid: "bg-primary text-paper", tint: "bg-[#e5e4fb]", ink: "text-[#312a9e]", sheet: "shadow-[5px_5px_0_0_var(--primary)] hover:shadow-[8px_8px_0_0_var(--primary)]" },
};

export function LevelBadge({ level, className }: { level: Level; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center rounded-md px-2 font-display text-sm leading-none font-semibold",
        LEVEL_STYLE[level].solid,
        className,
      )}
    >
      {level}
    </span>
  );
}
