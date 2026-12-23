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
    alt: "Living room in morning light: ivory boucle sofa and walnut bookshelf against limewash plaster, round oak coffee table, sculptural armchair and brass floor lamp",
    caption: "Drag through the room. Every piece is measured.",
    sceneWidthCm: 580,
    // Visual check: tall shelf left, sofa centre, coffee table front-centre,
    // oak armchair right, floor lamp far right.
    hotspots: [
      { slug: "hylla-bookshelf", x: 24, y: 45 },
      { slug: "fjord-sofa", x: 53, y: 68 },
      { slug: "runda-coffee-table", x: 54, y: 88 },
      { slug: "aava-armchair", x: 88, y: 72 },
      { slug: "lys-floor-lamp", x: 79, y: 47 },
    ],
  },
  {
    id: "dining", label: "Dining", image: "/img/nr-room-dining.webp",
    alt: "Dining room in daylight: solid oak table under two black pendants, walnut sideboard and arched stone niche against limewash plaster",
    caption: "180 cm seats six. 240 cm seats eight. Check your wall first.",
    sceneWidthCm: 500,
    hotspots: [
      { slug: "langbord-dining-table", x: 57, y: 68 },
      { slug: "klokke-pendant", x: 58, y: 24 },
      { slug: "skenk-sideboard", x: 17, y: 66 },
      // Dining stools in the panorama are 4-legged chairs, not Pall — unlabelled.
    ],
  },
  {
    id: "work", label: "Work", image: "/img/nr-room-work.webp",
    alt: "Work room in morning light: walnut desk with boucle chair, oak bookshelf, stool and brass floor lamp by a linen-curtained window",
    caption: "140 × 70 cm of desk. Shelf, lamp and stool measured to match.",
    sceneWidthCm: 500,
    hotspots: [
      { slug: "hylla-bookshelf", x: 8, y: 45 },
      { slug: "skriv-desk", x: 48, y: 68 },
      { slug: "pall-stool", x: 75, y: 74 },
      { slug: "lys-floor-lamp", x: 71, y: 50 },
    ],
  },
];
