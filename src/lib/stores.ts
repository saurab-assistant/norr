import type { Store } from "./types";
import { norr } from "../data/stores/norr";
export const stores: Store[] = [norr];
export const getStore = (slug: string) => stores.find((s) => s.slug === slug);
