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
    alt: "Living room panorama: three-seat sofa, armchair, round coffee table, floor lamp and bookshelf against sage and slate walls",
    caption: "Drag through the room. Every piece is measured.",
    sceneWidthCm: 460,
    // Visual check: tall shelf left, sofa centre, coffee table front-centre,
    // oak armchair right, floor lamp far right.
    hotspots: [
      { slug: "hylla-bookshelf", x: 11, y: 38 },
      { slug: "fjord-sofa", x: 43, y: 66 },
      { slug: "runda-coffee-table", x: 56, y: 80 },
      { slug: "aava-armchair", x: 77, y: 70 },
      { slug: "lys-floor-lamp", x: 85, y: 38 },
    ],
  },
  {
    id: "dining", label: "Dining", image: "/img/nr-room-dining.webp",
    alt: "Dining room panorama: long dining table under pendant lights with chairs and a sideboard against sage and slate walls",
    caption: "180 cm seats six. 240 cm seats eight. Check your wall first.",
    sceneWidthCm: 400,
    hotspots: [
      { slug: "langbord-dining-table", x: 36, y: 63 },
      { slug: "klokke-pendant", x: 60, y: 24 },
      { slug: "skenk-sideboard", x: 25.5, y: 62 },
      // Dining stools in the panorama are 4-legged chairs, not Pall — unlabelled.
    ],
  },
  {
    id: "work", label: "Work", image: "/img/nr-room-work.webp",
    alt: "Work room panorama: desk, bookshelf, floor lamp and stool against sage and slate walls",
    caption: "140 × 70 cm of desk. Shelf, lamp and stool measured to match.",
    sceneWidthCm: 350,
    hotspots: [
      { slug: "hylla-bookshelf", x: 11, y: 55 },
      { slug: "skriv-desk", x: 47, y: 68 },
      { slug: "pall-stool", x: 52, y: 82 },
      { slug: "lys-floor-lamp", x: 83, y: 50 },
    ],
  },
];
