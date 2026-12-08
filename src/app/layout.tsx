import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { SiteHeader } from "@/components/site-header";

import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BukaKelas — Kelas online SD, SMP, SMA",
  description:
    "Katalog kelas akademik SD, SMP, dan SMA dengan harga jelas. Bayar otomatis, kelas langsung terbuka.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${sans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
