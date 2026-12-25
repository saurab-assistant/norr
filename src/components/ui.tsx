"use client";
import { useEffect, useState, ReactNode } from "react";
import Link from "next/link";

/* ---- Scroll choreography ----
   One layer, mounted by template.tsx. Hidden initial states exist only while
   this effect has tagged an element (data-reveal) inside .store.motion-on, so
   without JS, or with reduced motion, everything is simply visible.
   Only elements present when a page mounts are choreographed: anything added
   later (filtered cards, fit card, panels, drawer, sheet) shows at once. */
const REVEAL_IMG = ".card-img,.material-img,.workshop-img,.story .img,.tile";
const REVEAL_COPY = [
  ".section-head", ".section-sub", ".card-body", ".material-card figcaption",
  ".article-card>p", ".article-card>h3", ".testi", ".story>div:not(.img)",
  ".workshop-grid>div>h2", ".workshop-grid>div>p", ".stats div", ".values-list li",
  ".delivery-grid>div>h2", ".checklist li", ".delivery-note", ".package-table p",
  ".interlude-copy>*", ".empty", ".pdp-buy>*", ".pdp-more>*", ".page-hero>*",
].join(",");
const REVEAL_ALL = `${REVEAL_IMG},${REVEAL_COPY}`;
const REVEAL_SKIP = ".drawer,.quick-choose,.sticky-atc,.toast,.fit-card,.wall-panel,.refine-panel";
const REVEAL_ITEM = ".card,.material-card,.article-card";
const PARALLAX = ".interlude-img img,.workshop-img img";

// The page the visitor landed on is never hidden or curtained; pages they walk to are.
let entryPath: string | null = null;
let hasNavigated = false;
const isEntry = (pathname: string) => !hasNavigated && (entryPath === null || entryPath === pathname);

export function MotionLayer({ pathname }: { pathname: string }) {
  useEffect(() => {
    const firstLoad = isEntry(pathname);
    entryPath ??= pathname;
    if (!firstLoad) hasNavigated = true;
    const store = document.querySelector<HTMLElement>(".store");
    const main = document.getElementById("main");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!store || !main || mq.matches || !("IntersectionObserver" in window)) return;
    store.classList.add("motion-on");

    const timers = new Set<number>();
    const tagged = new Set<HTMLElement>();
    const clear = (el: HTMLElement) => {
      el.removeAttribute("data-reveal"); el.removeAttribute("data-in");
      el.style.removeProperty("--rd"); tagged.delete(el);
    };

    const io = new IntersectionObserver(entries => {
      // Stagger by position among the siblings that arrive together.
      const groups = new Map<Element | null, Element[]>();
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) {
          // Jumped over (anchor, find, fast flick, restored scroll): already
          // passed elements must never stay blank above the visitor.
          if (e.boundingClientRect.bottom < 0) {
            io.unobserve(el);
            el.style.setProperty("--rd", "0s");
            el.setAttribute("data-in", "");
            const t = window.setTimeout(() => { timers.delete(t); clear(el); }, 1600);
            timers.add(t);
          }
          continue;
        }
        io.unobserve(el);
        let item: Element = el.closest(REVEAL_ITEM) ?? el;
        while (item.parentElement && item.parentElement !== main && item.parentElement.children.length === 1) item = item.parentElement;
        const group = groups.get(item.parentElement) ?? [];
        if (!group.includes(item)) group.push(item);
        groups.set(item.parentElement, group);
        const delay = Math.min(group.indexOf(item) * 0.09, 0.36);
        el.style.setProperty("--rd", `${delay}s`);
        el.setAttribute("data-in", "");
        // Hand the element back to its own CSS so hover transitions carry no stagger.
        const t = window.setTimeout(() => { timers.delete(t); clear(el); }, delay * 1000 + 1500);
        timers.add(t);
      }
    }, { rootMargin: "0px 0px -7% 0px" });

    main.querySelectorAll<HTMLElement>(REVEAL_ALL).forEach(el => {
      if (el.closest(REVEAL_SKIP)) return;
      const isImg = el.matches(REVEAL_IMG);
      if (!isImg && el.querySelector(REVEAL_ALL)) return; // its parts are choreographed instead
      if (firstLoad) {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return;
      }
      el.setAttribute("data-reveal", isImg ? "img" : "copy");
      tagged.add(el); io.observe(el);
    });

    const drifting = [...main.querySelectorAll<HTMLElement>(PARALLAX)];
    let frame = 0;
    const drift = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const img of drifting) {
        const box = img.parentElement!.getBoundingClientRect();
        if (box.bottom < -80 || box.top > vh + 80) continue;
        const t = Math.max(-1, Math.min(1, (box.top + box.height / 2 - vh / 2) / ((vh + box.height) / 2)));
        // 1.12 scale leaves 6% of bleed per edge; stay inside it on short images.
        const amp = Math.min(28, box.height * 0.055);
        img.style.transform = `translate3d(0,${(-t * amp).toFixed(1)}px,0) scale(1.12)`;
      }
    };
    // Safety sweep: IO can miss an element a jump scrolls clean over.
    const sweep = () => {
      for (const el of [...tagged]) {
        if (el.hasAttribute("data-in")) continue;
        if (el.getBoundingClientRect().bottom < 0) {
          io.unobserve(el);
          el.style.setProperty("--rd", "0s");
          el.setAttribute("data-in", "");
          const t = window.setTimeout(() => { timers.delete(t); clear(el); }, 1600);
          timers.add(t);
        }
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { drift(); sweep(); }); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (drifting.length) drift();

    const stop = () => {
      io.disconnect();
      timers.forEach(t => clearTimeout(t)); timers.clear();
      [...tagged].forEach(clear);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      drifting.forEach(img => { img.style.transform = ""; });
      store.classList.remove("motion-on");
    };
    const onPreference = () => { if (mq.matches) stop(); };
    mq.addEventListener("change", onPreference);
    return () => { mq.removeEventListener("change", onPreference); stop(); };
  }, [pathname]);
  return null;
}

/* Ink-green panel that lifts off each newly navigated page. Never on first load. */
export function PageCurtain({ pathname }: { pathname: string }) {
  const [show] = useState(() => !isEntry(pathname));
  return show ? <div className="page-curtain" aria-hidden="true" /> : null;
}

/* Plain wrapper kept for call-site compatibility; MotionLayer does the work. */
export function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}

/* Static utility strip (no marquee motion). */
export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="utility-strip" aria-label="Store promises">
      <div className="wrap utility-strip-in">
        {items.map(t => <span key={t}>{t}</span>)}
      </div>
    </div>
  );
}

export function SectionHead({ title, href, linkText }: { eyebrow?: string; title: string; href?: string; linkText?: string }) {
  return (
    <div className="section-head">
      <h2 className="display">{title}</h2>
      {href && <Link className="link-arrow" href={href}>{linkText || "View all"} <span aria-hidden="true">→</span></Link>}
    </div>
  );
}

export function BackToTop() {
  // No floating circle over the rooms — the footer and sticky header carry
  // navigation, as in a gallery. Kept as a no-op for call-site compatibility.
  return null;
}
