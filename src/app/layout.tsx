import type { Metadata } from "next";
import { Libre_Baskerville, Work_Sans } from "next/font/google";
import "./globals.css";

const libre = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-libre", display: "swap" });
const work = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-work", display: "swap" });

const vars = [libre, work].map(f => f.variable).join(" ");

export const metadata: Metadata = { title: "Ten Stores — E-commerce Portfolio", description: "Ten original full e-commerce stores across jewellery, fashion, beauty, home and more." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={vars}>{children}</body></html>;
}
