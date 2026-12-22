import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["400", "600", "800"], variable: "--f-manrope", display: "swap" });

export const metadata: Metadata = { title: "Norr Living — Every piece is measured", description: "Ten pieces of Scandinavian furniture with width, depth, seat height, package size and lead time on every one. Free swatches, 60-day trial, 10-year frame warranty." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={manrope.variable}><link rel="preload" as="image" href="/img/nr-room-living.webp" />{children}</body></html>;
}
