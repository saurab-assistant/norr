import type { RoomId } from "../lib/types";

/* Room panorama config. Hotspot x/y are % of the panorama image width/height
   (estimates — tuned against screenshots). Dimension labels never live here;
   they are read from product data at render time. sceneWidthCm is the
   approximate wall run the panorama depicts, used only for the progress
   ruler and dimension-line length — the room is illustrative, not to scale. */
export interface Hotspot { slug: string; x: number; y: number; }
export interface RoomScene {
  id: RoomId; label: string; image: string; alt: string; caption: string;
  sceneWidthCm: number; hotspots: Hotspot[];
}

export const ROOMS: RoomScene[] = [
  {
    id: "living", label: "Living", image: "/img/nr-room-living.webp",
    alt: "Living room in late light: oat three-seat sofa and walnut bookshelf against a deep ink-green wall, round coffee table, armchair and floor lamp",
    caption: "Drag through the room. Every piece is measured.",
    sceneWidthCm: 580,
    // Visual check: tall shelf left, sofa centre, coffee table front-centre,
    // oak armchair right, floor lamp far right.
    hotspots: [
      { slug: "hylla-bookshelf", x: 17, y: 48 },
      { slug: "fjord-sofa", x: 48, y: 64 },
      { slug: "runda-coffee-table", x: 54, y: 82 },
      { slug: "aava-armchair", x: 85, y: 72 },
      { slug: "lys-floor-lamp", x: 74, y: 42 },
    ],
  },
  {
    id: "dining", label: "Dining", image: "/img/nr-room-dining.webp",
    alt: "Dining room in late light: walnut table under two black pendants, walnut sideboard against a deep slate-green wall",
    caption: "180 cm seats six. 240 cm seats eight. Check your wall first.",
    sceneWidthCm: 500,
    hotspots: [
      { slug: "langbord-dining-table", x: 58, y: 64 },
      { slug: "klokke-pendant", x: 48, y: 26 },
      { slug: "skenk-sideboard", x: 25, y: 62 },
      // Dining stools in the panorama are 4-legged chairs, not Pall — unlabelled.
    ],
  },
  {
    id: "work", label: "Work", image: "/img/nr-room-work.webp",
    alt: "Work room in late light: walnut desk and oak bookshelf against a deep ink-green wall, stool and floor lamp by the window",
    caption: "140 × 70 cm of desk. Shelf, lamp and stool measured to match.",
    sceneWidthCm: 500,
    hotspots: [
      { slug: "hylla-bookshelf", x: 11, y: 52 },
      { slug: "skriv-desk", x: 50, y: 60 },
      { slug: "pall-stool", x: 63, y: 78 },
      { slug: "lys-floor-lamp", x: 71, y: 40 },
    ],
  },
];
