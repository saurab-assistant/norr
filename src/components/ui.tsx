"use client";
import { useEffect, useState, ReactNode } from "react";
import Link from "next/link";

/* Norr motion rule: spatial only (pan + dimension draw). No fade/parallax
   reveals — Reveal is a plain wrapper kept for call-site compatibility. */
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
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    window.addEventListener("scroll", on, { passive: true }); on();
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (!show) return null;
  return <button className="to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}>↑</button>;
}
