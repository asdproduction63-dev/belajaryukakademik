import { LEVEL_STYLE } from "@/components/course/level-badge";
import { initials, type Teacher } from "@/lib/teachers/types";
import { cn } from "@/lib/utils";

/**
 * The teacher's own photo when the admin added one; otherwise their initials
 * on the color of their first level. Never a stock face or a generated one.
 */
export function TeacherAvatar({
  teacher,
  className,
}: {
  teacher: Pick<Teacher, "name" | "photoUrl" | "levels">;
  className?: string;
}) {
  if (teacher.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote hosts are not configured yet
      <img
        src={teacher.photoUrl}
        alt={`Foto ${teacher.name}`}
        width={160}
        height={160}
        loading="lazy"
        className={cn("aspect-square shrink-0 rounded-2xl border-2 border-foreground object-cover", className)}
      />
    );
  }
  const style = LEVEL_STYLE[teacher.levels[0] ?? "SMA"];
  return (
    <span
      aria-hidden
      className={cn(
        "flex aspect-square shrink-0 items-center justify-center rounded-2xl border-2 border-foreground font-display font-bold",
        style.tint,
        style.ink,
        className,
      )}
    >
      {initials(teacher.name)}
    </span>
  );
}
