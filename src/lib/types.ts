export type HeroVariant = "split" | "fullbleed" | "centered" | "asymmetric" | "cinematic" | "poster";
export type HeaderVariant = "classic" | "centered" | "minimal" | "bold";
export type CardVariant = "editorial" | "minimal" | "bold" | "soft";

export interface Theme {
  bg: string; surface: string; ink: string; muted: string; accent: string; accentInk: string;
  line: string; dark: string; darkInk: string;
  fontDisplay: string; // key into font map in layout
  fontBody: string;
  radius: string; // e.g. "0px" | "18px"
  hero: HeroVariant; header: HeaderVariant; card: CardVariant;
  uppercase: boolean; // headings uppercase
  marquee: string[];
  accentOnDark?: string; // accent variant legible on dark sections
  motion?: "quiet" | "calm" | "glam" | "bold" | "playful"; // motion personality
  imgFilter?: string; // cohesive photographic treatment
}
export interface Variant { name: string; options: string[]; }
export interface Product {
  slug: string; name: string; price: number; compareAt?: number;
  collection: string; // collection slug
  badge?: string; rating: number; reviews: number;
  short: string; description: string; details: string[];
  images: string[]; // 2-3 verified URLs
  variants: Variant[]; // 1-2 variant axes
  tags: string[];
  stock?: "in" | "low" | "out";
}
export interface Collection { slug: string; name: string; tagline: string; image: string; }
export interface Article { slug: string; title: string; excerpt: string; image: string; date: string; readMins: number; body: string[]; }
export interface Faq { q: string; a: string; }
export interface Testimonial { quote: string; name: string; role: string; }
export interface Store {
  slug: string; brand: string; industry: string; tagline: string;
  announcement: string; promoCode: string; promoPct: number; freeShipOver: number; shipFlat: number;
  theme: Theme;
  hero: { eyebrow: string; title: string; sub: string; cta: string; ctaHref: string; image: string; image2?: string; video?: string; };
  story: { eyebrow: string; title: string; body: string[]; image: string; stats: { value: string; label: string }[] };
  values: { title: string; body: string }[]; // 3-4
  testimonials: Testimonial[]; // 3
  collections: Collection[]; // 3+
  products: Product[]; // 8-12
  articles: Article[]; // 3+
  faqs: Faq[]; // 6+
  contact: { email: string; phone: string; address: string; hours: string };
  socials: string[];
  newsletter: { title: string; sub: string };
  filters: string[]; // filter facet labels derived from tags, e.g. ["Gold","Silver"]
}
