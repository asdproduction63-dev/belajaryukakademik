import { cn } from "@/lib/utils";

import { AuthBrandPanel } from "./auth-brand-panel";

const DEFAULT_TAGLINE =
  "Kelas SD, SMP, dan SMA live di Ruang BelajarYuk atau lewat Zoom dan Google Meet. Rekaman setiap pertemuan bisa kamu putar ulang.";

/**
 * Sign-up and sign-in pages: a diagonal split screen. Phones: the indigo panel
 * on top, cut diagonally at its foot, the form overlapping it. Tablets and up:
 * the panel on the left, cut diagonally on its right edge, the form beside it.
 * Sign-up shows the app icon and slides its card in from the right.
 */
export function AuthShell({
  title,
  description,
  children,
  footer,
  tagline = DEFAULT_TAGLINE,
  variant = "signin",
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  tagline?: string;
  variant?: "signin" | "signup";
}) {
  const signup = variant === "signup";
  return (
    <main className="grid w-full flex-1 overflow-x-clip md:min-h-[calc(100svh-4rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <AuthBrandPanel tagline={tagline} mark={signup ? "icon" : "logo"} />

      <div className="relative z-10 flex flex-col justify-center px-4 pb-16 max-md:-mt-6 md:py-12 md:pr-8 md:pl-0 lg:pr-16">
        <div
          className={cn(
            "mx-auto w-full max-w-md md:-ml-[12%] lg:-ml-[8%]",
            signup ? "auth-form-slide" : "auth-form",
          )}
        >
          <div className="rounded-2xl border-2 border-foreground bg-paper p-6 shadow-sticker sm:p-8">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-5 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </div>
    </main>
  );
}
