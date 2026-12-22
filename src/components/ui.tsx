"use client";
import { useEffect, useRef, useState, ReactNode } from "react";
import Link from "next/link";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    // Content is visible by default (no-JS safe). Only hide-then-reveal
    // elements that start below the fold once JS is running.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;
    setArmed(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`${armed ? "reveal" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export function Marquee({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`marquee ${paused ? "paused" : ""}`}>
      <div className="marquee-track" aria-hidden="true">{row.map((t, i) => <span key={i}>{t} ✦</span>)}</div>
      <button className="marquee-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "Play scrolling banner" : "Pause scrolling banner"}>{paused ? "▶" : "❚❚"}</button>
    </div>
  );
}

export function SectionHead({ eyebrow, title, href, linkText }: { eyebrow: string; title: string; href?: string; linkText?: string }) {
  return (
    <Reveal><div className="section-head">
      <div><p className="eyebrow">{eyebrow}</p><h2 className="display">{title}</h2></div>
      {href && <Link className="link-arrow" href={href}>{linkText || "View all"} <span aria-hidden="true">→</span></Link>}
    </div></Reveal>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    window.addEventListener("scroll", on, { passive: true }); on();
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (!show) return null;
  return <button className="to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑</button>;
}
