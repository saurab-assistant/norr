import type { Metadata } from "next";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--f-manrope", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--f-cormorant", display: "swap" });

export const metadata: Metadata = { title: "NORR — Made slowly, measured honestly", description: "Ten pieces of Scandinavian furniture in solid oak, walnut and wool, made in small workshops in Denmark and Portugal. Free swatches, 60-day trial, 10-year frame warranty." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={`${manrope.variable} ${cormorant.variable}`}><link rel="preload" as="image" href="/img/nr-room-living.webp" /><link rel="preload" as="image" href="/img/nr-room-dining.webp" /><link rel="preload" as="image" href="/img/nr-room-work.webp" />{children}</body></html>;
}
