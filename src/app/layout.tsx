import type { Metadata } from "next";
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google";

import { SplashScreen } from "@/components/brand/splash-screen";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "./globals.css";

// Body: designed by an Indonesian type studio, reads well small on phones.
const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Headings: round and heavy like the letters of the logo (DESIGN.md).
const display = Fredoka({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "BelajarYuk!! Akademik · Kelas online SD, SMP, SMA",
    template: "%s · BelajarYuk!! Akademik",
  },
  description:
    "Katalog kelas akademik SD, SMP, dan SMA dengan harga jelas. Bayar otomatis, kelas langsung terbuka.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${sans.variable} ${display.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <SplashScreen />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
