import type { Product, RoomId } from "./types";

export const ROOM_LABEL: Record<RoomId, string> = { living: "Living", dining: "Dining", work: "Work" };

/** "210 × 92 × 84 cm" / "Ø90 × 38 cm" — always from structured data. */
export function dimsLabel(p: Product): string {
  const { w, d, h } = p.dims;
  return p.round ? `Ø${w} × ${h} cm` : `${w} × ${d} × ${h} cm`;
}
export function widthLabel(p: Product): string {
  return p.round ? `Ø${p.dims.w} cm` : `${p.dims.w} cm wide`;
}
export function packageLabel(p: Product): string {
  const boxes = p.package.boxes === 1 ? "1 box" : `${p.package.boxes} boxes`;
  return `${boxes} · largest ${p.package.dims} · ${p.package.weightKg} kg`;
}
export function assemblyLabel(p: Product): string {
  return p.assemblyMins === 0 ? "Arrives assembled" : `${p.assemblyMins} min assembly, tools included`;
}
/** Lead time for the current variant selection (per-variant override wins). */
export function leadFor(p: Product, sel: string[] = []): string {
  for (const s of sel) if (p.variantLead?.[s]) return p.variantLead[s];
  return p.leadTime.label;
}

export type FitState = "fits" | "tight" | "too-wide";
/** Fit of a piece against the user's wall/room width. Tight = under 30 cm spare. */
export function fitState(p: Product, roomWidth: number): FitState {
  const spare = roomWidth - p.dims.w;
  if (spare < 0) return "too-wide";
  if (spare < 30) return "tight";
  return "fits";
}
const WALL_PIECES = new Set(["fjord-sofa","skenk-sideboard","hylla-bookshelf","skriv-desk","langbord-dining-table","aava-armchair"]);
export function isWallPiece(p: Product): boolean { return WALL_PIECES.has(p.slug); }
export function fitLabel(p: Product, roomWidth: number): string {
  if (!isWallPiece(p)) {
    if (p.slug === "klokke-pendant") return `Ø${p.dims.w} cm shade · hang 70–80 cm above the table`;
    if (p.slug === "lys-floor-lamp") return `${p.dims.h} cm tall · ${p.dims.w} cm base footprint`;
    if (p.slug === "runda-coffee-table") return `Ø${p.dims.w} cm · leave 40 cm clearance to the sofa`;
    if (p.slug === "pall-stool") return `Ø${p.dims.w} cm footprint · seat ${p.seatH ?? p.dims.h} cm`;
    return dimsLabel(p);
  }
  const spare = roomWidth - p.dims.w;
  const ext = p.extendsTo ? ` · extends to ${p.extendsTo} cm (${roomWidth - p.extendsTo >= 0 ? `${roomWidth - p.extendsTo} cm to spare extended` : `${p.extendsTo - roomWidth} cm too wide extended`})` : "";
  if (spare < 0) return `${Math.abs(spare)} cm too wide for a ${roomWidth} cm wall${ext}`;
  if (spare < 30) return `Tight on a ${roomWidth} cm wall — ${spare} cm to spare${ext}`;
  return `Fits a ${roomWidth} cm wall with ${spare} cm to spare${ext}`;
}
export const FIT_SHORT: Record<FitState, string> = { fits: "Fits", tight: "Tight", "too-wide": "Too wide" };

export const MATERIAL_DOT: Record<string, string> = {
  Oak: "#C8A87C", Walnut: "#6B4A33", Wool: "#D8D2C4", Linen: "#E4DECF",
  Steel: "#5A6B73", Aluminium: "#9FB2B9", Black: "#2B2B2B", Beech: "#D9BE96",
};
export const OPTION_DOT: Record<string, string> = {
  Oak: "#C8A87C", Walnut: "#6B4A33", Black: "#2B2B2B",
  "Oat Wool": "#D8D2C4", "Slate Wool": "#5E7180", "Moss Wool": "#7C8B6F", "Stone Linen": "#DCD6C8",
};
