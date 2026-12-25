"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Product, RoomId, Store } from "../lib/types";
import { ROOMS } from "../data/rooms";
import { useCart } from "../lib/cart";
import { money } from "../lib/format";
import { variantPrice } from "../lib/pricing";
import { assemblyLabel, dimsLabel, fitLabel, fitState, leadFor, ROOM_LABEL } from "../lib/furniture";
import { RoomWidthControl, ShopGrid } from "./product";
import { Newsletter, SwatchForm, SWATCHES } from "./forms";

/* Norr Living — Rooms at Full Scale (illustrative, never claimed 1:1).
   First viewport is a tool: room tabs, a drag-panorama with numbered
   hotspots on real catalogue pieces, a dimension line from structured data,
   a cm progress ruler, and one wall-width control that re-annotates the
   hotspots and every catalogue card below. Motion is spatial only. */

/* Horizontal centre of each room's main piece, as a fraction of the panorama.
   The stage height is capped against its width in CSS so the whole piece fits. */
const ROOM_FOCUS: Record<RoomId, number> = { living: 0.535, dining: 0.57, work: 0.48 };
const SETTLE_PX = 70, SETTLE_MS = 1600;

function FitCard({ store, product, roomWidth, room, onClose }: {
  store: Store; product: Product; roomWidth: number; room: RoomId; onClose: () => void;
}) {
  const { add } = useCart();
  const [sel, setSel] = useState<string[]>(product.variants.map(v => v.options[0]));
  const [added, setAdded] = useState(false);
  const price = variantPrice(product.price, product.variants, sel);
  const fit = fitState(product, roomWidth);
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => { cardRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); }, []);
  return (
    <div ref={cardRef} className="fit-card" role="region" aria-label={`Fit details for ${product.name}`} aria-live="polite">
      <div className="fit-main">
        <p className="fit-kicker">In the {ROOM_LABEL[room].toLowerCase()} room</p>
        <h3>{product.name}</h3>
        <p className="fit-dims">{dimsLabel(product)}{product.extendsTo ? `, extends to ${product.extendsTo} cm` : ""}{product.seatH ? ` · seat height ${product.seatH} cm` : ""}</p>
        <p className={`fit-tag fit-${fit}`}>{fitLabel(product, roomWidth)}</p>
        <p className="fit-meta">from {money(product.price)} · {leadFor(product, sel)}</p>
      </div>
      <div className="fit-actions">
        {product.variants.map((v, vi) => (
          <div key={v.name} className="qc-group">
            <span className="qc-label">{v.name}: {sel[vi]}</span>
            <div className="qc-opts">{v.options.map(o => (
              <button key={o} className={`qc-opt ${sel[vi] === o ? "on" : ""}`} aria-pressed={sel[vi] === o}
                onClick={() => setSel(sel.map((s, i) => i === vi ? o : s))}>{o}</button>
            ))}</div>
          </div>
        ))}
        <div className="fit-buttons">
          <button className={`btn accent ${added ? "added" : ""}`} aria-live="polite" onClick={() => {
            add({ slug: product.slug, name: product.name, price, image: product.images[0], variant: product.variants.map((v, i) => `${v.name}: ${sel[i]}`).join(" · ") });
            setAdded(true); setTimeout(() => setAdded(false), 1600);
          }}>{added ? "Added ✓" : `Add to bag — ${money(price)}`}</button>
          <Link className="btn ghost" href={`/${store.slug}/products/${product.slug}`}>View piece →</Link>
          <button className="fit-close" onClick={onClose} aria-label="Close fit card">Close</button>
        </div>
      </div>
    </div>
  );
}

export function StoreHome({ store }: { store: Store }) {
  const b = `/${store.slug}`;
  const [roomId, setRoomId] = useState<RoomId>("living");
  const [roomWidth, setRoomWidth] = useState(300);
  const [selected, setSelected] = useState<string | null>(null);
  const [wallOpen, setWallOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [maxPan, setMaxPan] = useState(0);
  const [frameW, setFrameW] = useState(0);
  const [reduced, setReduced] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startX: number; startOffset: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const suppressClick = useRef(0);
  const raf = useRef<number>(0);
  const dragLabel = useRef<HTMLSpanElement>(null);
  const [framing, setFraming] = useState(0); // bumped on every room choice
  const settled = useRef(-1);
  const [warm, setWarm] = useState(false); // other rooms' images mounted, ready to crossfade

  const scene = ROOMS.find(r => r.id === roomId)!;
  const bySlug = useMemo(() => new Map(store.products.map(p => [p.slug, p])), [store]);
  const selectedProduct = selected ? bySlug.get(selected) : undefined;
  const selectedHotspot = scene.hotspots.find(h => h.slug === selected);
  const heroPiece = bySlug.get(roomId === "living" ? "fjord-sofa" : roomId === "dining" ? "langbord-dining-table" : "skriv-desk");

  const clamp = useCallback((x: number) => Math.min(0, Math.max(-maxPan, x)), [maxPan]);

  const interacted = useRef(false);
  const measure = useCallback(() => {
    const f = frameRef.current, i = innerRef.current;
    if (!f || !i) return;
    setFrameW(f.clientWidth);
    setMaxPan(Math.max(0, i.clientWidth - f.clientWidth));
  }, []);
  // Open every room centred on its main piece, easing the last few pixels into place.
  useEffect(() => {
    if (interacted.current || frameW === 0 || maxPan === 0) return;
    const target = clamp(frameW / 2 - ROOM_FOCUS[roomId] * (frameW + maxPan));
    const alreadySettled = settled.current === framing;
    settled.current = framing;
    if (alreadySettled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOffset(target); return; }
    const from = clamp(target + SETTLE_PX), t0 = performance.now();
    setOffset(from);
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / SETTLE_MS));
      setOffset(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [frameW, maxPan, roomId, framing, clamp]);

  useEffect(() => { const t = setTimeout(() => setWarm(true), 1500); return () => clearTimeout(t); }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (frameRef.current) ro.observe(frameRef.current);
    if (innerRef.current) ro.observe(innerRef.current);
    return () => ro.disconnect();
  }, [measure, roomId]);

  useEffect(() => { setOffset(o => clamp(o)); }, [maxPan, clamp]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const goRoom = useCallback((id: RoomId, pushHash = true) => {
    cancelAnimationFrame(raf.current);
    interacted.current = false;
    setWarm(true); setRoomId(id); setSelected(null); setFraming(n => n + 1);
    if (pushHash) history.replaceState(null, "", `#room-${id}`);
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const m = location.hash.match(/^#room-(living|dining|work)$/);
      if (m) goRoom(m[1] as RoomId, false);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [goRoom]);

  const panBy = useCallback((dx: number) => {
    interacted.current = true;
    cancelAnimationFrame(raf.current);
    setOffset(o => clamp(o + dx));
  }, [clamp]);

  const onPointerDown = (e: React.PointerEvent) => {
    interacted.current = true;
    if (e.button !== undefined && e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    drag.current = { id: e.pointerId, startX: e.clientX, startOffset: offset, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") {
      if (e.buttons === 0) drag.current = null; // released outside the frame
      const label = dragLabel.current, box = frameRef.current?.getBoundingClientRect();
      if (label && box) {
        label.style.transform = `translate(${e.clientX - box.left}px,${e.clientY - box.top}px) translate(-50%,-50%)`;
        label.toggleAttribute("data-off", e.buttons !== 0 || !!(e.target as Element).closest(".hotspot"));
      }
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) d.moved = true;
    if (!d.moved) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = (e.clientX - d.lastX) / dt; // px per ms
    d.lastX = e.clientX; d.lastT = now;
    setOffset(clamp(d.startOffset + dx));
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    suppressClick.current = Date.now();
    if (reduced) return;
    let v = d.v * 16; // px per frame
    if (Math.abs(v) < 1.5) return;
    const step = () => {
      v *= 0.94;
      setOffset(o => {
        const next = clamp(o + v);
        if (next === o || Math.abs(v) < 0.4) { cancelAnimationFrame(raf.current); return next; }
        raf.current = requestAnimationFrame(step);
        return next;
      });
    };
    raf.current = requestAnimationFrame(step);
  };

  const onFrameKey = (e: React.KeyboardEvent) => {
    const step = Math.max(120, frameW * 0.35);
    if (e.key === "ArrowRight") { e.preventDefault(); panBy(-step); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); panBy(step); }
    else if (e.key === "Home") { e.preventDefault(); panBy(maxPan); }
    else if (e.key === "End") { e.preventDefault(); panBy(-maxPan); }
  };

  const pickHotspot = (slug: string) => {
    if (Date.now() - suppressClick.current < 250) return;
    setSelected(s => s === slug ? null : slug);
  };

  const innerW = frameW + maxPan;
  const visibleFrac = innerW > 0 ? frameW / innerW : 1;
  const panFrac = maxPan > 0 ? -offset / maxPan : 0;

  const largestBoxes = ["fjord-sofa", "langbord-dining-table", "skenk-sideboard", "hylla-bookshelf"]
    .map(s => bySlug.get(s)!).filter(Boolean);

  return (
    <div className="norr-home">
      <section className="room-tool" aria-label="Norr rooms">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="hero-copy-top">
            <p className="eyebrow hero-eyebrow">Copenhagen · Ten pieces only</p>
            <h1><span className="hero-line">Made slowly.</span><span className="hero-line"><em>Measured honestly.</em></span></h1>
            </div>
            <div className="hero-copy-bottom">
            <p className="hero-sub">Solid oak, walnut and wool from small workshops in Denmark and Portugal.</p>
            <a className="hero-cta" href="#pieces">Explore the collection</a>
            {heroPiece && (
              <button type="button" className="hero-caption" onClick={() => setSelected(s => s === heroPiece.slug ? null : heroPiece.slug)}
                aria-pressed={selected === heroPiece.slug}
                aria-label={`Pictured: ${heroPiece.name}, from ${money(heroPiece.price)}. See fit details.`}>
                Pictured — <b>{heroPiece.name}</b> · from {money(heroPiece.price)}
              </button>
            )}
            <p className="hero-note">Drag the room to walk through it. Tap a piece to see whether it fits your wall.</p>
            </div>
          </div>
          <div className="hero-stage">
            <div className="pano-frame" ref={frameRef} tabIndex={0} role="region"
              aria-label={`${scene.label} room panorama. Drag or use arrow keys to pan. ${scene.hotspots.length} pieces.`}
              onKeyDown={onFrameKey}
              onPointerDown={onPointerDown} onPointerMove={onPointerMove}
              onPointerUp={endDrag} onPointerCancel={endDrag}>
          <div className="pano-inner" ref={innerRef} style={{ transform: frameW === 0 ? `translateX(calc(50cqw - ${ROOM_FOCUS[roomId] * 100}%))` : `translateX(${offset}px)` }}>
            {ROOMS.map(r => (r.id === roomId || warm) && (
              <Image key={r.id} src={r.image} alt={r.id === roomId ? r.alt : ""} aria-hidden={r.id !== roomId} fill
                priority={r.id === "living"} loading={r.id === "living" ? undefined : "eager"}
                sizes="210vw" draggable={false} className={`pano-img ${r.id === roomId ? "on" : ""}`} />
            ))}
            {selectedProduct && selectedHotspot && (
              <div className="dim-overlay" key={selectedProduct.slug} aria-hidden="true"
                style={{
                  left: `${Math.min(96, Math.max(4, selectedHotspot.x))}%`,
                  top: `${Math.min(88, selectedHotspot.y + 9)}%`,
                  width: `${(selectedProduct.dims.w / scene.sceneWidthCm) * 100}%`,
                }}>
                <span className="dim-overlay-label">{selectedProduct.dims.w} cm{selectedProduct.seatH ? ` · seat ${selectedProduct.seatH}` : ""}</span>
              </div>
            )}
            {scene.hotspots.map((h, i) => {
              const p = bySlug.get(h.slug)!;
              const fit = fitState(p, roomWidth);
              const screenX = frameW > 0 ? (h.x / 100) * innerW + offset : 999;
              const inFrame = frameW === 0 || (screenX > 20 && screenX < frameW - 20);
              return (
                <button key={h.slug} type="button" tabIndex={inFrame ? 0 : -1} aria-hidden={!inFrame}
                  className={`hotspot fit-${fit} ${selected === h.slug ? "on" : ""}`}
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                  aria-pressed={selected === h.slug}
                  aria-label={`${i + 1}. ${p.name}, ${dimsLabel(p)}${p.seatH ? `, seat height ${p.seatH} centimetres` : ""}. ${fitLabel(p, roomWidth)}. From ${money(p.price)}.`}
                  onClick={() => pickHotspot(h.slug)}>
                  <span className="hotspot-num" aria-hidden="true"><i /></span><span className="hotspot-label" aria-hidden="true"><b>{p.name}</b> · from {money(p.price)}</span>
                  {fit !== "fits" && <span className="hotspot-fit">{fit === "tight" ? "tight" : "too wide"}</span>}
                </button>
              );
            })}
          </div>
              <span className="pano-drag" ref={dragLabel} aria-hidden="true">Drag</span>
              <div className="pano-ruler" aria-hidden="true">
                <span className="ruler-window" style={{ left: `${panFrac * (1 - visibleFrac) * 100}%`, width: `${visibleFrac * 100}%` }} />
              </div>
            </div>
            <div className="hero-stage-bar">
              <div className="room-tabs" role="tablist" aria-label="Choose a room">
                {ROOMS.map(r => (
                  <button key={r.id} role="tab" id={`tab-room-${r.id}`} aria-selected={roomId === r.id}
                    className={`room-tab ${roomId === r.id ? "on" : ""}`} onClick={() => goRoom(r.id)}>
                    {r.label}
                  </button>
                ))}
              </div>
              <span className="hero-stage-hint" aria-hidden="true">Drag to explore →</span>
            </div>
          </div>
        </div>
        <div className="wrap">
          <div className="room-bar">
            <ol className="piece-index" aria-label={`Pieces in the ${scene.label} room`}>
              {scene.hotspots.map((h, i) => {
                const p = bySlug.get(h.slug)!;
                return (
                  <li key={h.slug}>
                    <button type="button" className={selected === h.slug ? "on" : ""} aria-pressed={selected === h.slug} onClick={() => setSelected(s => s === h.slug ? null : h.slug)}>
                      <b>{String(i + 1).padStart(2, "0")}</b>{p.name}
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="wall-affordance">
              <span className="pano-status" role="status">{scene.label} room · drag to explore</span>
              <button type="button" className="wall-toggle" aria-expanded={wallOpen} onClick={() => setWallOpen(o => !o)}>
                Your wall · <b>{roomWidth} cm</b> — {wallOpen ? "close" : "adjust"}
              </button>
            </div>
          </div>
          {wallOpen && (
            <div className="wall-panel">
              <p>Every piece is measured before you commit. Set your wall width and we will quietly check each piece against it — in the room above and across the collection below.</p>
              <RoomWidthControl value={roomWidth} onChange={setRoomWidth} id="home-room-width" />
            </div>
          )}
          {selectedProduct && (
            <FitCard key={selectedProduct.slug} store={store} product={selectedProduct}
              roomWidth={roomWidth} room={roomId} onClose={() => setSelected(null)} />
          )}
        </div>
      </section>

      <section className="section wrap" id="pieces" aria-label="All pieces">
        <div className="section-head">
          <h2 className="display">The collection</h2>
          <Link className="link-arrow" href={`${b}/shop`}>Shop all pieces</Link>
        </div>
        <p className="section-sub">Ten pieces, no seasons. Each one is made to order in the finish you choose — dimensions and lead times are listed quietly beneath every piece.</p>
        <ShopGrid store={store} products={store.products} roomWidth={roomWidth} />
      </section>

      <section className="interlude" aria-label="The dining room">
        <span className="interlude-img"><Image loading="eager" src="/img/nr-room-dining.webp" alt="Oak dining table under black pendants in a limewash dining room" fill sizes="100vw" /></span>
        <div className="wrap interlude-copy">
          <p className="eyebrow">The long table</p>
          <h2 className="display">Rooms are not filled.<br /><em>They are composed.</em></h2>
          <Link className="link-arrow" href={`${b}/collections/tables`}>Tables &amp; storage</Link>
        </div>
      </section>

      <section className="materials" id="materials" aria-label="Materials and free swatches">
        <div className="wrap">
          <div className="section-head"><h2 className="display">Oak, walnut, wool, linen.</h2></div>
          <p className="section-sub">Solid oak and walnut, oil not lacquer. Wool and linen covers that unzip. Swatches are free — live with them for a week, in your light, against your wall.</p>
          <div className="material-grid">
            {SWATCHES.map(s => (
              <figure key={s.id} className="material-card">
                <span className="material-img"><Image loading="eager" src={s.image} alt={`${s.label} material close-up`} fill sizes="(max-width:720px) 50vw, 25vw" /></span>
                <figcaption><b>{s.label}</b><span>{s.note}</span></figcaption>
              </figure>
            ))}
          </div>
          <SwatchForm />
        </div>
      </section>

      <section className="delivery" id="delivery" aria-label="Delivery, doorway check and trial">
        <div className="wrap delivery-grid">
          <div>
            <h2 className="display">Delivery, considered.</h2>
            <p className="section-sub">A piece should arrive as calmly as it will live. Before delivery day, walk the route once:</p>
            <ul className="checklist">
              <li><b>Door width</b> — narrowest door on the route, handle to frame.</li>
              <li><b>Stair turn</b> — landing depth where the box has to swing.</li>
              <li><b>Lift</b> — door height and cabin diagonal, if you have one.</li>
              <li><b>Hallway</b> — radiators and skirting count; measure the pinch point.</li>
            </ul>
            <p className="delivery-note">60-day trial with free collection · 10-year frame warranty · free delivery over {money(store.freeShipOver)}, flat {money(store.shipFlat)} below · room-of-choice delivery on sofa, sideboard and dining table.</p>
          </div>
          <div className="package-table" role="table" aria-label="Largest package sizes">
            <p className="package-head" role="row"><span>Piece</span><span>Largest box</span><span>Weight</span></p>
            {largestBoxes.map(p => (
              <p key={p.slug} role="row">
                <span><Link href={`${b}/products/${p.slug}`}>{p.name}</Link><small>{p.package.boxes} boxes · {assemblyLabel(p).toLowerCase()}</small></span>
                <span>{p.package.dims}</span>
                <span>{p.package.weightKg} kg</span>
              </p>
            ))}
            <p className="package-foot">Every piece lists its boxes the same way on its product page.</p>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-label="Workshop">
        <div className="workshop-grid">
          <span className="workshop-img">
            <Image loading="eager" src="/img/nr-workshop.webp" alt="Oak chair frame joint on a workshop bench with hand tools" fill sizes="(max-width:900px) 92vw, 50vw" />
          </span>
          <div>
            <h2 className="display">Made in small workshops.</h2>
            <p className="section-sub">Three family workshops in Denmark and Portugal. Mortise-and-tenon where a joint will do, joints that tighten rather than glue, spare parts kept for ten years.</p>
            <div className="stats">
              {store.story.stats.map(s => <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}
            </div>
            <ul className="values-list">
              {store.values.map(v => <li key={v.title}><b>{v.title}.</b> {v.body}</li>)}
            </ul>
            <p><Link className="link-arrow" href={`${b}/about`}>About Norr</Link></p>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-label="Journal" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2 className="display">Notes on living with less.</h2>
          <Link className="link-arrow" href={`${b}/journal`}>All notes</Link>
        </div>
        <div className="grid-3">
          {store.articles.map(a => (
            <article key={a.slug} className="article-card">
              <Link href={`${b}/journal/${a.slug}`}><div className="card-img">
                <Image loading="eager" src={a.image} alt={a.title} fill sizes="(max-width:720px) 92vw, 33vw" /></div></Link>
              <p className="meta">{a.date} · {a.readMins} min read</p>
              <h3><Link href={`${b}/journal/${a.slug}`}>{a.title}</Link></h3>
              <p>{a.excerpt}</p>
              <p><Link className="link-arrow" href={`${b}/journal/${a.slug}`}>Read</Link></p>
            </article>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-label="Sample reviews" style={{ paddingTop: 0 }}>
        <div className="section-head"><h2 className="display">In their words.</h2></div>
        <p className="section-sub">Concept store: these quotes are illustrative, shown so the layout can be judged honestly.</p>
        <div className="grid-3">
          {store.testimonials.map(t => (
            <figure className="testi" key={t.name}>
              <p>“{t.quote}”</p>
              <figcaption className="who"><b>{t.name}</b> · {t.role}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Newsletter store={store} />
    </div>
  );
}
