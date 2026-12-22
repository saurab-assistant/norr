"use client";
import { useEffect, useRef, ReactNode } from "react";
import Link from "next/link";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items, ...items, ...items];
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row.map((t, i) => <span key={i}>{t} ✦</span>)}</div></div>;
}

export function SectionHead({ eyebrow, title, href, linkText }: { eyebrow: string; title: string; href?: string; linkText?: string }) {
  return (
    <Reveal><div className="section-head">
      <div><p className="eyebrow">{eyebrow}</p><h2 className="display">{title}</h2></div>
      {href && <Link className="link-arrow" href={href}>{linkText || "View all"} →</Link>}
    </div></Reveal>
  );
}
