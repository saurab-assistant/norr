import type { Metadata } from "next";
import { getStore } from "./stores";
export async function storeMeta(slug: string, page: string): Promise<Metadata> {
  const s = getStore(slug); if (!s) return {};
  return { title: `${page} — ${s.brand}`, description: `${page} at ${s.brand}: ${s.tagline}`,
    openGraph: { title: `${page} — ${s.brand}`, description: s.tagline, images: [s.hero.image] } };
}
