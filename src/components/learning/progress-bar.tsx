import { cn } from "@/lib/utils";

/** Lessons done out of the course total, as a labelled bar. Green once finished. */
export function ProgressBar({
  label,
  completed,
  total,
  unit = "pertemuan selesai",
  className,
}: {
  /** Names what the bar measures, for screen readers. */
  label: string;
  completed: number;
  total: number;
  /** What the counts are of, as read after "3 dari 8". */
  unit?: string;
  className?: string;
}) {
  const done = total > 0 && completed >= total;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          {completed} dari {total} {unit}
        </span>
        <span className="font-medium tabular-nums">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        aria-valuetext={`${completed} dari ${total} ${unit}`}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full",
            done ? "bg-emerald-600" : "bg-primary",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
