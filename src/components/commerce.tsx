"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Product, Store } from "../lib/types";
import { useCart } from "../lib/cart";
import { money } from "../lib/format";
import { assemblyLabel, dimsLabel, leadFor, OPTION_DOT, packageLabel, ROOM_LABEL } from "../lib/furniture";
import { variantPrice } from "../lib/pricing";
import { ProductCard } from "./product";


function Silhouette({ product, x0, y0, rw, rh, floor }: { product: Product; x0: number; y0: number; rw: number; rh: number; floor: number }) {
  const slug = product.slug;
  const x1 = x0 + rw, legH = Math.min(26, rh * 0.18);
  const bodyB = floor - legH;
  const legs = (<>
    <line x1={x0 + rw * 0.06} y1={bodyB} x2={x0 + rw * 0.04} y2={floor} className="elev-body" />
    <line x1={x1 - rw * 0.06} y1={bodyB} x2={x1 - rw * 0.04} y2={floor} className="elev-body" />
  </>);
  if (slug.includes("sofa") || slug.includes("armchair")) {
    const armW = rw * (slug.includes("sofa") ? 0.09 : 0.14), seatY = y0 + rh * 0.52;
    const cushions = slug.includes("sofa") ? [1 / 3, 2 / 3] : [];
    return (<>
      <rect x={x0 + armW} y={y0} width={rw - armW * 2} height={seatY - y0} className="elev-fill" />
      {cushions.map(f => <line key={f} x1={x0 + armW + (rw - armW * 2) * f} y1={y0 + 4} x2={x0 + armW + (rw - armW * 2) * f} y2={seatY} className="elev-body" />)}
      <rect x={x0} y={y0 + rh * 0.22} width={armW} height={bodyB - y0 - rh * 0.22} className="elev-fill" />
      <rect x={x1 - armW} y={y0 + rh * 0.22} width={armW} height={bodyB - y0 - rh * 0.22} className="elev-fill" />
      <rect x={x0 + armW} y={seatY} width={rw - armW * 2} height={bodyB - seatY} className="elev-body" />
      {legs}
    </>);
  }
  if (slug.includes("bookshelf")) {
    const shelves = [0.2, 0.4, 0.6, 0.8];
    return (<>
      <rect x={x0} y={y0} width={rw} height={floor - y0} className="elev-body" />
      {shelves.map(f => <line key={f} x1={x0} y1={y0 + (floor - y0) * f} x2={x1} y2={y0 + (floor - y0) * f} className="elev-body" />)}
    </>);
  }
  if (slug.includes("sideboard")) {
    return (<>
      <rect x={x0} y={y0} width={rw} height={bodyB - y0} className="elev-fill" />
      <line x1={x0 + rw / 3} y1={y0} x2={x0 + rw / 3} y2={bodyB} className="elev-body" />
      <line x1={x0 + (rw * 2) / 3} y1={y0} x2={x0 + (rw * 2) / 3} y2={bodyB} className="elev-body" />
      <line x1={x0} y1={y0 + (bodyB - y0) * 0.32} x2={x1} y2={y0 + (bodyB - y0) * 0.32} className="elev-body" />
      {legs}
    </>);
  }
  if (slug.includes("pendant")) {
    const cx = x0 + rw / 2;
    return (<>
      <line x1={cx} y1={18} x2={cx} y2={y0} className="elev-body" />
      <path d={`M ${x0} ${floor - 30} Q ${cx} ${y0 - 6} ${x1} ${floor - 30} Z`} className="elev-fill" />
    </>);
  }
  if (slug.includes("lamp")) {
    const cx = x0 + rw / 2, shadeH = rh * 0.3;
    return (<>
      <path d={`M ${x0 + rw * 0.12} ${y0 + shadeH} L ${x0 + rw * 0.28} ${y0} L ${x1 - rw * 0.28} ${y0} L ${x1 - rw * 0.12} ${y0 + shadeH} Z`} className="elev-fill" />
      <line x1={cx} y1={y0 + shadeH} x2={cx} y2={floor} className="elev-body" />
      <line x1={cx - rw * 0.3} y1={floor} x2={cx + rw * 0.3} y2={floor} className="elev-body" />
    </>);
  }
  if (slug.includes("stool")) {
    return (<>
      <ellipse cx={x0 + rw / 2} cy={y0 + 7} rx={rw / 2} ry={8} className="elev-fill" />
      <line x1={x0 + rw * 0.16} y1={y0 + 12} x2={x0 + rw * 0.08} y2={floor} className="elev-body" />
      <line x1={x1 - rw * 0.16} y1={y0 + 12} x2={x1 - rw * 0.08} y2={floor} className="elev-body" />
      <line x1={x0 + rw * 0.12} y1={y0 + rh * 0.72} x2={x1 - rw * 0.12} y2={y0 + rh * 0.72} className="elev-body" />
    </>);
  }
  // tables & desk: top slab, apron/drawer, tapered legs
  const topH = Math.max(6, rh * 0.07);
  return (<>
    <rect x={x0} y={y0} width={rw} height={topH} className="elev-fill" />
    {slug.includes("desk") && <rect x={x0 + rw * 0.55} y={y0 + topH} width={rw * 0.38} height={rh * 0.16} className="elev-body" />}
    <line x1={x0 + rw * 0.07} y1={y0 + topH} x2={x0 + rw * 0.05} y2={floor} className="elev-body" />
    <line x1={x1 - rw * 0.07} y1={y0 + topH} x2={x1 - rw * 0.05} y2={floor} className="elev-body" />
  </>);
}

function DimensionElevation({ product }: { product: Product }) {
  const { w, d, h } = product.dims;
  const scale = Math.min(230 / w, 140 / h);
  const rw = Math.max(40, w * scale), rh = Math.max(22, h * scale);
  const x0 = (320 - rw) / 2, floor = 192, y0 = floor - rh;
  const seatY = product.seatH ? floor - product.seatH * scale : null;
  return (
    <figure className="elevation">
      <svg viewBox="0 0 320 232" role="img" aria-label={`Dimension drawing: ${product.name}, ${dimsLabel(product)}${product.seatH ? `, seat height ${product.seatH} centimetres` : ""}, depth ${d} centimetres`}>
        <line x1={x0} y1={y0 - 18} x2={x0 + rw} y2={y0 - 18} className="elev-line" />
        <line x1={x0} y1={y0 - 23} x2={x0} y2={y0 - 13} className="elev-line" />
        <line x1={x0 + rw} y1={y0 - 23} x2={x0 + rw} y2={y0 - 13} className="elev-line" />
        <text x={160} y={y0 - 27} textAnchor="middle" className="elev-text">{product.round ? `Ø${w}` : w} cm{product.extendsTo ? `, extends to ${product.extendsTo}` : ""}</text>
        <Silhouette product={product} x0={x0} y0={y0} rw={rw} rh={rh} floor={floor} />
        {seatY !== null && <>
          <line x1={x0 + 4} y1={seatY} x2={x0 + rw - 4} y2={seatY} className="elev-seat" />
          <text x={x0 + rw - 6} y={seatY - 6} textAnchor="end" className="elev-text">seat {product.seatH} cm</text>
        </>}
        <line x1={x0 - 18} y1={y0} x2={x0 - 18} y2={floor} className="elev-line" />
        <line x1={x0 - 23} y1={y0} x2={x0 - 13} y2={y0} className="elev-line" />
        <line x1={x0 - 23} y1={floor} x2={x0 - 13} y2={floor} className="elev-line" />
        <text x={x0 - 27} y={(y0 + floor) / 2} textAnchor="middle" className="elev-text" transform={`rotate(-90 ${x0 - 27} ${(y0 + floor) / 2})`}>{h} cm</text>
        <line x1={20} y1={floor} x2={300} y2={floor} className="elev-floor" />
        <text x={160} y={220} textAnchor="middle" className="elev-text">Depth {d} cm · front elevation</text>
      </svg>
      <figcaption>{dimsLabel(product)}{product.seatH ? ` · seat height ${product.seatH} cm` : ""} · {packageLabel(product)}</figcaption>
    </figure>
  );
}

const SWIPE_PX = 40;
/* Horizontal swipe or mouse drag. Vertical movement is left to the page (touch-action: pan-y). */
function useSwipe(onStep: (d: number) => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const swipedAt = useRef(0);
  return {
    justSwiped: () => Date.now() - swipedAt.current < 300,
    handlers: {
      onPointerDown: (e: React.PointerEvent) => { if (e.isPrimary && e.button === 0) start.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; },
      onPointerUp: (e: React.PointerEvent) => {
        const s = start.current; start.current = null;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
        swipedAt.current = Date.now();
        onStep(dx < 0 ? 1 : -1);
      },
      onPointerCancel: () => { start.current = null; },
    },
  };
}

function Lightbox({ product, index, onStep, onClose }: { product: Product; index: number; onStep: (d: number) => void; onClose: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const n = product.images.length;
  const swipe = useSwipe(d => { if (n > 1) onStep(d); });
  useEffect(() => {
    const invoker = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boxRef.current?.querySelector<HTMLElement>(".lightbox-close")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (n > 1 && e.key === "ArrowRight") { e.preventDefault(); onStep(1); }
      if (n > 1 && e.key === "ArrowLeft") { e.preventDefault(); onStep(-1); }
      if (e.key === "Tab" && boxRef.current) {
        const f = [...boxRef.current.querySelectorAll<HTMLElement>("button")];
        const first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (e.shiftKey ? at === first : at === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      invoker?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <div ref={boxRef} className="lightbox" role="dialog" aria-modal="true" aria-label={`${product.name}, enlarged image`}
      {...swipe.handlers}
      onClick={e => { if (!swipe.justSwiped() && !(e.target as Element).closest("img,button")) onClose(); }}>
      <button type="button" className="lightbox-close" aria-label="Close enlarged image" onClick={onClose}>Close</button>
      <Image key={index} className="lightbox-img" src={product.images[index]} alt={`${product.name} — view ${index + 1}`}
        width={2000} height={1600} sizes="94vw" loading="eager" draggable={false} />
      {n > 1 && <>
        <button type="button" className="gal-arrow prev" aria-label="Previous image" onClick={() => onStep(-1)}>←</button>
        <button type="button" className="gal-arrow next" aria-label="Next image" onClick={() => onStep(1)}>→</button>
      </>}
    </div>,
    document.querySelector(".store") || document.body
  );
}

export function PdpBuy({ store, product }: { store: Store; product: Product }) {
  const { add, toggleWish, isWished, showToast } = useCart();
  const [img, setImg] = useState(0);
  const [qty, setQtyLocal] = useState(1);
  const [sel, setSel] = useState<string[]>(product.variants.map(v => v.options[0]));
  const [added, setAdded] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const wished = isWished(product.slug);
  const variantLabel = product.variants.map((v, i) => `${v.name}: ${sel[i]}`).join(" · ");
  const unitPrice = variantPrice(product.price, product.variants, sel);
  const n = product.images.length;
  const step = (d: number) => setImg(i => (i + d + n) % n);
  const swipe = useSwipe(d => { if (n > 1) step(d); });
  const room = product.rooms[0];

  useEffect(() => {
    const el = buyRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);

  // Sticky buy column: when it is taller than the screen, stick once its end is in view
  // rather than pinning its top and leaving "Add to bag" below the fold.
  useEffect(() => {
    const el = columnRef.current; if (!el) return;
    const place = () => el.style.setProperty("--buy-top", `${Math.min(104, window.innerHeight - el.offsetHeight - 24)}px`);
    place();
    const ro = new ResizeObserver(place); ro.observe(el);
    window.addEventListener("resize", place);
    return () => { ro.disconnect(); window.removeEventListener("resize", place); };
  }, []);

  const doAdd = () => {
    add({ slug: product.slug, name: product.name, price: unitPrice, image: product.images[0], variant: variantLabel }, qty);
    setAdded(true); setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="pdp">
      <div className="pdp-media">
        <div className="gallery-main" role="group" aria-label={`Images of ${product.name}`} {...swipe.handlers}
          onKeyDown={e => {
            if (n < 2 || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
            e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1);
          }}>
          {product.images.map((src, i) => (
            <Image key={src + i} className={`gal-img ${i === img ? "on" : ""}`} src={src} alt={i === img ? `${product.name} — view ${i + 1}` : ""} fill sizes="(max-width:900px) 92vw, 50vw" priority={i === 0} aria-hidden={i !== img} />
          ))}
          
          <button type="button" className="gal-open" aria-haspopup="dialog" aria-label={`Enlarge image ${img + 1} of ${product.name}`}
            onClick={e => { if (swipe.justSwiped()) return; e.currentTarget.focus(); setZoomed(true); }} />
          {n > 1 && <>
            <button type="button" className="gal-arrow prev" aria-label="Previous image" onClick={() => step(-1)}>←</button>
            <button type="button" className="gal-arrow next" aria-label="Next image" onClick={() => step(1)}>→</button>
            <span className="sr-only" aria-live="polite">Image {img + 1} of {n}</span>
          </>}
        </div>
        {n > 1 && <div className="gal-progress" aria-hidden="true">{product.images.map((src, i) => <i key={src + i} className={i === img ? "on" : ""} />)}</div>}
        {n > 1 && (
          <div className="thumbs">{product.images.map((src, i) => (
            <button key={i} className={`thumb ${img === i ? "on" : ""}`} onClick={() => setImg(i)} aria-label={`View image ${i + 1} of ${product.name}`} aria-pressed={img === i}>
              <Image src={src} alt="" fill sizes="84px" /></button>
          ))}</div>
        )}
        <DimensionElevation product={product} />
        <p className="pdp-room-link"><Link className="link-arrow" href={`/${store.slug}#room-${room}`}>See it in the {ROOM_LABEL[room].toLowerCase()} room →</Link></p>
      </div>
      <div className="pdp-info">
        <div className="pdp-buy" ref={columnRef}>
        <p className="crumbs"><Link href={`/${store.slug}`}>Rooms</Link> / <Link href={`/${store.slug}/shop`}>Pieces</Link> / <Link href={`/${store.slug}/collections/${product.collection}`}>{store.collections.find(c => c.slug === product.collection)?.name || product.collection}</Link> / {product.name}</p>
        <h1 className="display">{product.name}</h1>
        <p className="pdp-short">{product.short}</p>
        <p className="price" aria-live="polite"><span>{money(unitPrice)}</span></p>
        <p className="desc">{product.description}</p>
        {product.stock === "low" && <p className="stock-low">Made in small batches — lead time below is the honest wait.</p>}
        <div className="swatch-note">
          <span>Not sure on finish?</span>
          <Link href={`/${store.slug}#materials`}>Order free swatches first →</Link>
        </div>
        {product.variants.map((v, vi) => (
          <fieldset className="variant-group" key={v.name}>
            <legend className="vlabel">{v.name}: <span>{sel[vi]}</span></legend>
            <div className="opts">{v.options.map(o => (
              <button key={o} className={`opt ${sel[vi] === o ? "on" : ""}`} aria-pressed={sel[vi] === o}
                onClick={() => setSel(sel.map((x, i) => i === vi ? o : x))}>
                {OPTION_DOT[o] && <i className="opt-dot" style={{ background: OPTION_DOT[o] }} aria-hidden="true" />}{o}
              </button>
            ))}</div>
          </fieldset>
        ))}
        <p className="lead-line" aria-live="polite"><b>{leadFor(product, sel)}</b> — {variantLabel}.</p>
        <div className="qty-row" ref={buyRef}>
          <div className="qty" aria-label="Quantity">
            <button aria-label="Decrease quantity" onClick={() => setQtyLocal(Math.max(1, qty - 1))}>−</button>
            <span key={qty} className="qty-num" aria-live="polite">{qty}</span>
            <button aria-label="Increase quantity" onClick={() => setQtyLocal(Math.min(99, qty + 1))}>+</button>
          </div>
          <button className={`btn accent ${added ? "added" : ""}`} onClick={doAdd} aria-live="polite">
            {added ? "Added to bag ✓" : `Add to bag — ${money(unitPrice * qty)}`}
          </button>
          <button className="btn ghost wish-btn" aria-pressed={wished} aria-label={wished ? "Remove from saved pieces" : "Save this piece"} onClick={() => { toggleWish(product.slug); showToast(wished ? "Removed from saved pieces" : "Saved — find it under the heart"); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2.1.8-1.3 2.2-2.1 3.8-2.1 2.5 0 4.7 1.9 4.7 4.8 0 3.9-3.5 7.2-8.5 11.2Z" /></svg>
          </button>
        </div>
        </div>
        <div className="pdp-more">
        <div className="spec-table" role="table" aria-label="Measurements and delivery">
          <p role="row"><span>Dimensions</span><b>{dimsLabel(product)}{product.extendsTo ? `, extends to ${product.extendsTo} cm` : ""}</b></p>
          {product.seatH && <p role="row"><span>Seat height</span><b>{product.seatH} cm</b></p>}
          <p role="row"><span>Lead time</span><b>{leadFor(product, sel)}</b></p>
          <p role="row"><span>Package</span><b>{packageLabel(product)}</b></p>
          <p role="row"><span>Doorway check</span><b>Largest box {product.package.dims} — measure door, stair turn and lift against it</b></p>
          <p role="row"><span>Assembly</span><b>{assemblyLabel(product)}</b></p>
          <p role="row"><span>Materials</span><b>{product.materials.join(" · ")}</b></p>
          <p role="row"><span>Rooms</span><b>{product.rooms.map(r => ROOM_LABEL[r]).join(" · ")}</b></p>
        </div>
        <div className="trust">
          <div><b>60-day trial</b>Live with it; free collection and full refund if not right</div>
          <div><b>10-year frame warranty</b>Spare parts kept for 10 years after a design retires</div>
          <div><b>Delivery</b>Free over {money(store.freeShipOver)} · flat {money(store.shipFlat)} below</div>
        </div>
        <ul className="details-list">{product.details.map(d => <li key={d}>{d}</li>)}</ul>
        </div>
      </div>
      {zoomed && <Lightbox product={product} index={img} onStep={step} onClose={() => setZoomed(false)} />}
      {showBar && <div className="sticky-atc show">
        <div className="sticky-atc-in wrap">
          <div className="sticky-meta"><b>{product.name}</b><span>{dimsLabel(product)} · {money(unitPrice)}</span></div>
          <button className={`btn accent ${added ? "added" : ""}`} onClick={doAdd}>{added ? "Added ✓" : "Add to bag"}</button>
        </div>
      </div>}
    </div>
  );
}

export function ProductReviews({ store, product }: { store: Store; product: Product }) {
  return (
    <section className="section wrap" id="reviews" style={{ paddingTop: 0 }}>
      <div className="section-head"><h2 className="display">In their words.</h2></div>
      <p className="section-sub">Illustrative quotes for this concept store.</p>
      <div className="grid-3">
        {store.testimonials.map(t => (
          <figure className="testi" key={t.name}>
            <p>“{t.quote}”</p>
            <figcaption className="who"><b>{t.name}</b> · {t.role}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function useTotals(store: Store, promo: string) {
  const { subtotal } = useCart();
  const discount = promo.trim().toUpperCase() === store.promoCode ? subtotal * store.promoPct / 100 : 0;
  const shipping = subtotal === 0 ? 0 : (subtotal - discount >= store.freeShipOver ? 0 : store.shipFlat);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export function CartView({ store }: { store: Store }) {
  const { items, setQty, remove, restore, showToast, promo: applied, setPromo: setApplied } = useCart();
  const [promo, setPromoInput] = useState(applied); const [promoMsg, setPromoMsg] = useState("");
  const t = useTotals(store, applied);
  const b = `/${store.slug}`;
  if (items.length === 0) return (
    <div className="empty"><h3>Your cart is empty</h3><p>Start with our bestsellers — free shipping over {money(store.freeShipOver)}.</p>
      <p style={{ marginTop: "1.6rem" }}><Link className="btn" href={`${b}/shop`}>Shop all products</Link></p></div>
  );
  return (
    <div className="cart-layout">
      <div>
        {items.map(i => (
          <div className="cart-line" key={i.key}>
            <Link className="img" href={`${b}/products/${i.slug}`}><Image src={i.image} alt={i.name} fill sizes="96px" /></Link>
            <div>
              <Link href={`${b}/products/${i.slug}`}><b>{i.name}</b></Link>
              <p className="muted" style={{ fontSize: ".88rem", margin: ".3rem 0 .7rem" }}>{i.variant} · {money(i.price)} each</p>
              <div className="qty" style={{ width: "fit-content" }}>
                <button aria-label={`Decrease quantity of ${i.name}`} onClick={() => { if (i.qty <= 1) { const g = remove(i.key); if (g) showToast(`${g.name} removed`, "Undo", () => restore(g)); } else setQty(i.key, i.qty - 1); }}>−</button><span key={i.qty} className="qty-num" aria-live="polite">{i.qty}</span>
                <button aria-label={`Increase quantity of ${i.name}`} onClick={() => setQty(i.key, i.qty + 1)}>+</button>
              </div>
              <button className="remove-btn" onClick={() => { const g = remove(i.key); if (g) showToast(`${g.name} removed`, "Undo", () => restore(g)); }}>Remove</button>
            </div>
            <b>{money(i.price * i.qty)}</b>
          </div>
        ))}
        <p style={{ marginTop: "1.6rem" }}><Link className="link-arrow" href={`${b}/shop`}>← Continue shopping</Link></p>
      </div>
      <aside className="summary">
        <h3>Order summary</h3>
        <p style={{ fontSize: ".92rem" }} aria-live="polite">{t.subtotal - t.discount >= store.freeShipOver ? <b>Free shipping unlocked ✓</b> : <>Add <b>{money(store.freeShipOver - (t.subtotal - t.discount))}</b> more for free shipping</>}</p>
        <div className={`progress ${t.subtotal - t.discount >= store.freeShipOver ? "done" : ""}`} role="progressbar" aria-label="Progress to free shipping" aria-valuemin={0} aria-valuemax={store.freeShipOver} aria-valuenow={Math.min(store.freeShipOver, Math.round(t.subtotal - t.discount))}><i style={{ width: `${Math.min(100, (t.subtotal - t.discount) / store.freeShipOver * 100)}%` }} /></div>
        <div className="promo-row">
          <input className="input" placeholder={`Promo code (try ${store.promoCode})`} value={promo} onChange={e => setPromoInput(e.target.value)} aria-label="Promo code" />
          <button className="btn ghost" onClick={() => {
            if (promo.trim().toUpperCase() === store.promoCode) { setApplied(promo); setPromoMsg(`✓ ${store.promoPct}% discount applied`); }
            else { setApplied(""); setPromoMsg("That code is not valid."); }
          }}>Apply</button>
        </div>
        {promoMsg && <p role="status" style={{ fontSize: ".9rem", fontWeight: 600, color: applied ? "var(--accent)" : "var(--error)" }}>{promoMsg}</p>}
        <div className="sum-row"><span>Subtotal</span><span>{money(t.subtotal)}</span></div>
        {t.discount > 0 && <div className="sum-row"><span>Discount ({store.promoCode})</span><span>−{money(t.discount)}</span></div>}
        <div className="sum-row"><span>Shipping</span><span>{t.shipping === 0 ? "Free" : money(t.shipping)}</span></div>
        <div className="sum-row total"><span>Total</span><span>{money(t.total)}</span></div>
        <Link className="btn accent" href={`${b}/checkout`} style={{ width: "100%", justifyContent: "center", marginTop: "1.2rem" }}>Proceed to checkout</Link>
        <p className="muted" style={{ fontSize: ".84rem", marginTop: ".9rem", textAlign: "center" }}>Easy returns (see FAQ) · Secure demo checkout</p>
      </aside>
    </div>
  );
}

export function CheckoutView({ store }: { store: Store }) {
  const { items, clear, promo: applied, setPromo: setApplied } = useCart();
  const [promo, setPromoInput] = useState(applied); const [promoErr, setPromoErr] = useState("");
  const t = useTotals(store, applied);
  const [f, setF] = useState({ name: "", email: "", address: "", city: "", postcode: "", country: "United States", card: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<{ items: typeof items; total: number; discount: number; shipping: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const b = `/${store.slug}`;
  const set = (k: string, v: string) => {
    let val = v;
    if (k === "card") val = v.replace(/[^0-9]/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
    if (k === "expiry") { const d = v.replace(/[^0-9]/g, "").slice(0, 4); val = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; }
    if (k === "cvc") val = v.replace(/[^0-9]/g, "").slice(0, 4);
    setF({ ...f, [k]: val });
    if (errors[k]) setErrors({ ...errors, [k]: "" });
  };

  if (order) return (
    <div className="confirm">
      <div className="tick">✓</div>
      <p className="meta">Order {order}</p>
      <h1 className="display">Thank you, {f.name.split(" ")[0]}.</h1>
      <p>Your {store.brand} order is confirmed (demo checkout — no payment was taken). A receipt would be sent to <b>{f.email}</b>. Lead times are stated per piece and finish on each product page; a firm date would be emailed before dispatch to {f.address}, {f.city} {f.postcode}.</p>
      {snapshot && <div className="confirm-summary">
        {snapshot.items.map(i => <div className="sum-row" key={i.key}><span>{i.name} · {i.variant} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}
        {snapshot.discount > 0 && <div className="sum-row"><span>Discount</span><span>−{money(snapshot.discount)}</span></div>}
        <div className="sum-row"><span>Shipping</span><span>{snapshot.shipping === 0 ? "Free" : money(snapshot.shipping)}</span></div>
        <div className="sum-row total"><span>Total</span><span>{money(snapshot.total)}</span></div>
      </div>}
      <div className="hero-ctas" style={{ justifyContent: "center" }}>
        <Link className="btn" href={`${b}/shop`}>Continue shopping</Link>
        <Link className="btn ghost" href={b}>Back to {store.brand} home</Link>
      </div>
    </div>
  );
  if (items.length === 0) return (
    <div className="empty"><h3>Nothing to check out yet</h3><p>Your cart is empty — add something you love first.</p>
      <p style={{ marginTop: "1.6rem" }}><Link className="btn" href={`${b}/shop`}>Shop all products</Link></p></div>
  );
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = "Enter a valid email.";
    if (f.address.trim().length < 5) er.address = "Enter your street address.";
    if (f.city.trim().length < 2) er.city = "Enter your city.";
    if (f.postcode.trim().length < 3) er.postcode = "Enter your postcode / ZIP.";
    if (!/^\d{12,19}$/.test(f.card.replace(/[\s-]/g, ""))) er.card = "Enter a card number (demo — any 12+ digits).";
    const expM = f.expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!expM) er.expiry = "Use a valid MM/YY.";
    else { const now = new Date(); const exp = new Date(2000 + Number(expM[2]), Number(expM[1]), 0); if (exp < now) er.expiry = "This card has expired."; }
    if (!/^\d{3,4}$/.test(f.cvc)) er.cvc = "3–4 digits.";
    setErrors(er);
    const firstBad = Object.keys(er)[0];
    if (firstBad) { document.getElementById(`co-${firstBad}`)?.focus(); return; }
    setProcessing(true);
    setTimeout(() => {
      setSnapshot({ items: [...items], total: t.total, discount: t.discount, shipping: t.shipping });
      setOrder(`#${store.slug.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`);
      clear(); setApplied(""); setProcessing(false);
    }, 900);
  };
  const field = (k: string, label: string, props: Record<string, string> = {}, full = false) => (
    <div className={`field ${full ? "full" : ""}`} key={k}>
      <label htmlFor={`co-${k}`}>{label} *</label>
      <input id={`co-${k}`} className="input" required aria-required="true" aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `co-${k}-err` : undefined} value={(f as Record<string, string>)[k]} onChange={e => set(k, e.target.value)} {...props} />
      {errors[k] && <span className="err" id={`co-${k}-err`} role="alert">{errors[k]}</span>}
    </div>
  );
  return (
    <div className="cart-layout">
      <form className="form-grid" onSubmit={submit} noValidate>
        <h3 className="display" style={{ gridColumn: "1/-1", fontSize: "1.6rem" }}>Delivery details</h3>
        {field("name", "Full name", { autoComplete: "name", placeholder: "Alex Morgan" })}
        {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@email.com" })}
        {field("address", "Street address", { autoComplete: "street-address", placeholder: "12 Willow Lane" }, true)}
        {field("city", "City", { autoComplete: "address-level2", placeholder: "Austin" })}
        {field("postcode", "Postcode / ZIP", { autoComplete: "postal-code", placeholder: "78701" })}
        <div className="field full"><label htmlFor="co-country">Country *</label>
          <select id="co-country" className="input" value={f.country} onChange={e => set("country", e.target.value)}>
            {["United States", "United Kingdom", "India", "Canada", "Australia", "Germany", "France", "UAE", "Singapore"].map(c => <option key={c}>{c}</option>)}
          </select></div>
        <h3 className="display" style={{ gridColumn: "1/-1", fontSize: "1.6rem", marginTop: "1rem" }}>Payment <span className="muted" style={{ fontSize: ".95rem", fontFamily: "var(--font-body)" }}>(demo — no real charge)</span></h3>
        {field("card", "Card number", { inputMode: "numeric", autoComplete: "cc-number", placeholder: "4242 4242 4242 4242" }, true)}
        {field("expiry", "Expiry MM/YY", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "12/28" })}
        {field("cvc", "CVC", { inputMode: "numeric", autoComplete: "cc-csc", placeholder: "123" })}
        <div className="field full"><button className="btn accent" type="submit" disabled={processing} aria-live="polite" style={{ justifyContent: "center", padding: "1.15rem" }}>{processing ? <><span className="spinner" aria-hidden="true" /> Processing…</> : `Pay ${money(t.total)} (demo)`}</button></div>
      </form>
      <aside className="summary">
        <h3>Your order</h3>
        {items.map(i => (
          <div className="cart-line" key={i.key} style={{ gridTemplateColumns: "64px 1fr auto" }}>
            <div className="img"><Image src={i.image} alt={i.name} fill sizes="64px" /></div>
            <div><b style={{ fontSize: ".95rem" }}>{i.name}</b><p className="muted" style={{ fontSize: ".84rem" }}>{i.variant} × {i.qty}</p></div>
            <b>{money(i.price * i.qty)}</b>
          </div>
        ))}
        <div className="promo-row">
          <input className="input" placeholder={`Promo (try ${store.promoCode})`} value={promo} onChange={e => setPromoInput(e.target.value)} aria-label="Promo code" />
          <button type="button" className="btn ghost" onClick={() => { if (promo.trim().toUpperCase() === store.promoCode) { setApplied(promo); setPromoErr(""); } else { setApplied(""); setPromoErr("That code is not valid."); } }}>Apply</button>
        </div>
        {applied && <p role="status" style={{ fontWeight: 600, color: "var(--accent)", fontSize: ".9rem" }}>✓ {store.promoPct}% discount applied</p>}
        {promoErr && <p role="status" style={{ fontWeight: 600, color: "var(--error)", fontSize: ".9rem" }}>{promoErr}</p>}
        <div className="sum-row"><span>Subtotal</span><span>{money(t.subtotal)}</span></div>
        {t.discount > 0 && <div className="sum-row"><span>Discount</span><span>−{money(t.discount)}</span></div>}
        <div className="sum-row"><span>Shipping</span><span>{t.shipping === 0 ? "Free" : money(t.shipping)}</span></div>
        <div className="sum-row total"><span>Total</span><span>{money(t.total)}</span></div>
        <p style={{ marginTop: "1rem" }}><Link className="link-arrow" href={`${b}/cart`}>← Back to cart</Link></p>
      </aside>
    </div>
  );
}

export function SearchView({ store, initial = "" }: { store: Store; initial?: string }) {
  const [q, setQ] = useState(initial);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return store.products;
    const terms = s.split(/\s+/);
    return store.products.filter(p => { const hay = [p.name, p.short, p.description, p.collection, ...p.tags, ...p.materials, ...p.rooms, dimsLabel(p)].join(" ").toLowerCase(); return terms.every(t => hay.includes(t)); });
  }, [q, store]);
  const articles = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return [];
    return store.articles.filter(a => (a.title + a.excerpt).toLowerCase().includes(s));
  }, [q, store]);
  return (
    <div>
      <form className="search-big" onSubmit={e => e.preventDefault()} role="search">
        <label htmlFor="search-q" style={{ position: "absolute", left: "-9999px" }}>Search {store.brand}</label>
        <input id="search-q" className="input" placeholder="Search by piece, material, room or size — try “oak” or “210”" value={q} onChange={e => setQ(e.target.value)} autoFocus />
        {q && <button type="button" className="btn ghost" onClick={() => setQ("")}>Clear</button>}
      </form>
      <div className="chips" style={{ margin: "1.4rem 0 2.4rem" }}>
        <span className="muted" style={{ alignSelf: "center", fontSize: ".9rem" }}>Popular:</span>
        {store.filters.slice(0, 5).map(f => <button key={f} className="chip" onClick={() => setQ(f)}>{f}</button>)}
      </div>
      <p className="muted" role="status" style={{ marginBottom: "1.6rem" }}>{q ? `${results.length} piece${results.length === 1 ? "" : "s"} for “${q}”` : "All ten pieces"}</p>
      {results.length === 0 ? (
        <div className="empty"><h3>No matches for “{q}”</h3><p>Check the spelling, try one of these, or browse the full collection.</p>
          <div className="chips" style={{ justifyContent: "center", marginTop: "1.4rem" }}>
            {store.filters.slice(0, 4).map(fl => <button key={fl} className="chip" onClick={() => setQ(fl)}>{fl}</button>)}
          </div>
          <p style={{ marginTop: "1.4rem" }}><Link className="btn" href={`/${store.slug}/shop`}>Shop all</Link></p></div>
      ) : <div className="grid-products grid-anim" key={q}>{results.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={Math.min(i, 7) * 45} />)}</div>}
      {articles.length > 0 && (
        <div style={{ marginTop: "3.5rem" }}><h3 className="display" style={{ fontSize: "1.8rem", marginBottom: "1.2rem" }}>From the journal</h3>
          {articles.map(a => <p key={a.slug} style={{ marginBottom: ".8rem" }}><Link className="link-arrow" href={`/${store.slug}/journal/${a.slug}`}>{a.title}</Link></p>)}
        </div>
      )}
    </div>
  );
}

export function WishlistView({ store }: { store: Store }) {
  const { wishlist, add, setDrawerOpen, showToast } = useCart();
  const products = store.products.filter(p => wishlist.includes(p.slug));
  if (products.length === 0) return (
    <div className="empty"><h3>No saved pieces yet</h3><p>Tap the heart on any piece to save it here. Dimensions and fit tags travel with it.</p>
      <p style={{ marginTop: "1.6rem" }}><Link className="btn" href={`/${store.slug}/shop`}>See all ten pieces</Link></p></div>
  );
  return (<>
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1.6rem" }}>
      <button className="btn accent" onClick={() => {
        const sized = products.filter(p => p.variants.some(v => v.options.length > 1 && /size|shade|ring|fit|length/i.test(v.name)));
        const ready = products.filter(p => !sized.includes(p));
        ready.forEach(p => add({ slug: p.slug, name: p.name, price: variantPrice(p.price, p.variants, p.variants.map(v => v.options[0])), image: p.images[0], variant: p.variants.map(v => `${v.name}: ${v.options[0]}`).join(" · ") }, 1, false));
        if (sized.length) showToast(`${ready.length} added — ${sized.length} need a size/shade choice on their product page`);
        if (ready.length) setDrawerOpen(true);
      }}>
        Add all to bag
      </button>
    </div>
    <div className="grid-products">{products.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={(i % 4) * 70} />)}</div>
  </>);
}
