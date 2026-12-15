import { initials } from "@/lib/teachers/types";
import { cn } from "@/lib/utils";

/** The signed-in user's photo, or their initials on indigo when there is none. */
export function UserAvatar({
  name,
  image,
  className,
}: {
  name: string;
  image: string | null;
  className?: string;
}) {
  const base = "flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-foreground shadow-sticker-sm";
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote hosts are not configured yet
      <img src={image} alt="" width={36} height={36} className={cn(base, "object-cover", className)} />
    );
  }
  return (
    <span aria-hidden className={cn(base, "bg-primary font-display text-sm font-bold text-primary-foreground", className)}>
      {initials(name)}
    </span>
  );
}
