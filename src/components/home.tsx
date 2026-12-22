"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Product, RoomId, Store } from "../lib/types";
import { ROOMS } from "../data/rooms";
import { useCart } from "../lib/cart";
import { money } from "../lib/format";
import { variantPrice } from "../lib/pricing";
import { assemblyLabel, dimsLabel, fitLabel, fitState, leadFor, packageLabel, ROOM_LABEL } from "../lib/furniture";
import { ProductCard, RoomWidthControl, ShopGrid } from "./product";
import { Newsletter, SwatchForm, SWATCHES } from "./forms";

/* Norr Living — Rooms at Full Scale (illustrative, never claimed 1:1).
   First viewport is a tool: room tabs, a drag-panorama with numbered
   hotspots on real catalogue pieces, a dimension line from structured data,
   a cm progress ruler, and one wall-width control that re-annotates the
   hotspots and every catalogue card below. Motion is spatial only. */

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
        <p className="fit-kicker">{ROOM_LABEL[room]} room · piece in view</p>
        <h3>{product.name}</h3>
        <p className="fit-dims">{dimsLabel(product)}{product.extendsTo ? `, extends to ${product.extendsTo} cm` : ""}{product.seatH ? ` · seat height ${product.seatH} cm` : ""}</p>
        <p className={`fit-tag fit-${fit}`}>{fitLabel(product, roomWidth)}</p>
        <p className="fit-meta">from {money(product.price)} · {leadFor(product, sel)} · {packageLabel(product)} · {assemblyLabel(product).toLowerCase()}</p>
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
          <button className="btn ghost" onClick={onClose} aria-label="Close fit card">Close</button>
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
  const [offset, setOffset] = useState(0);
  const [maxPan, setMaxPan] = useState(0);
  const [frameW, setFrameW] = useState(0);
  const [reduced, setReduced] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startX: number; startOffset: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const suppressClick = useRef(0);
  const raf = useRef<number>(0);

  const scene = ROOMS.find(r => r.id === roomId)!;
  const bySlug = useMemo(() => new Map(store.products.map(p => [p.slug, p])), [store]);
  const selectedProduct = selected ? bySlug.get(selected) : undefined;
  const selectedHotspot = scene.hotspots.find(h => h.slug === selected);

  const clamp = useCallback((x: number) => Math.min(0, Math.max(-maxPan, x)), [maxPan]);

  const measure = useCallback(() => {
    const f = frameRef.current, i = innerRef.current;
    if (!f || !i) return;
    setFrameW(f.clientWidth);
    setMaxPan(Math.max(0, i.clientWidth - f.clientWidth));
  }, []);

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
    setRoomId(id); setSelected(null); setOffset(0);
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
    cancelAnimationFrame(raf.current);
    setOffset(o => clamp(o + dx));
  }, [clamp]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== undefined && e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    drag.current = { id: e.pointerId, startX: e.clientX, startOffset: offset, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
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
    else if (e.key === "Home") { e.preventDefault(); cancelAnimationFrame(raf.current); setOffset(0); }
    else if (e.key === "End") { e.preventDefault(); cancelAnimationFrame(raf.current); setOffset(-maxPan); }
  };

  const pickHotspot = (slug: string) => {
    if (Date.now() - suppressClick.current < 250) return;
    setSelected(s => s === slug ? null : slug);
  };

  const innerW = frameW + maxPan;
  const visibleFrac = innerW > 0 ? frameW / innerW : 1;
  const panFrac = maxPan > 0 ? -offset / maxPan : 0;
  const cmFrom = Math.round(panFrac * (1 - visibleFrac) * scene.sceneWidthCm);
  const cmTo = Math.round(cmFrom + visibleFrac * scene.sceneWidthCm);
  const rulerTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let cm = 0; cm <= scene.sceneWidthCm; cm += 60) ticks.push(cm);
    return ticks;
  }, [scene]);

  const largestBoxes = ["fjord-sofa", "langbord-dining-table", "skenk-sideboard", "hylla-bookshelf"]
    .map(s => bySlug.get(s)!).filter(Boolean);

  return (
    <div className="norr-home">
      <section className="room-tool" aria-label="Room planner">
        <div className="wrap room-head">
          <div>
            <h1 className="room-title">Rooms, measured.</h1>
            <p className="room-caption" aria-live="polite">{scene.caption}</p>
          </div>
          <RoomWidthControl value={roomWidth} onChange={setRoomWidth} id="home-room-width" />
        </div>
        <div className="wrap">
          <div className="room-tabs" role="tablist" aria-label="Choose a room">
            {ROOMS.map(r => (
              <button key={r.id} role="tab" id={`room-${r.id}`} aria-selected={roomId === r.id}
                className={`room-tab ${roomId === r.id ? "on" : ""}`} onClick={() => goRoom(r.id)}>
                {r.label}<span>{r.hotspots.length} pieces</span>
              </button>
            ))}
            <p className="room-hint">Drag, swipe or use ← → keys. Tap a number for fit.</p>
          </div>
        </div>

        <div className="pano-frame" ref={frameRef} tabIndex={0} role="region"
          aria-label={`${scene.label} room panorama. Drag or use arrow keys to pan. ${scene.hotspots.length} numbered pieces.`}
          onKeyDown={onFrameKey}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={endDrag} onPointerCancel={endDrag}>
          <div className="pano-inner" ref={innerRef} style={{ transform: `translateX(${offset}px)` }}>
            <Image key={scene.id} src={scene.image} alt={scene.alt} fill priority={roomId === "living"}
              sizes="210vw" draggable={false} className="pano-img" />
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
              return (
                <button key={h.slug} type="button"
                  className={`hotspot fit-${fit} ${selected === h.slug ? "on" : ""}`}
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                  aria-pressed={selected === h.slug}
                  aria-label={`${i + 1}. ${p.name}, ${dimsLabel(p)}${p.seatH ? `, seat height ${p.seatH} centimetres` : ""}. ${fitLabel(p, roomWidth)}. From ${money(p.price)}.`}
                  onClick={() => pickHotspot(h.slug)}>
                  <span className="hotspot-num">{i + 1}</span>
                  {fit !== "fits" && <span className="hotspot-fit">{fit === "tight" ? "tight" : "too wide"}</span>}
                </button>
              );
            })}
          </div>
          <div className="pano-controls">
            <button type="button" className="pano-btn" aria-label="Pan room left" disabled={offset >= 0}
              onClick={() => panBy(Math.max(160, frameW * 0.45))}>←</button>
            <button type="button" className="pano-btn" aria-label="Pan room right" disabled={offset <= -maxPan}
              onClick={() => panBy(-Math.max(160, frameW * 0.45))}>→</button>
          </div>
          <div className="pano-ruler" aria-hidden="true">
            {rulerTicks.map(cm => (
              <span key={cm} className="ruler-tick" style={{ left: `${(cm / scene.sceneWidthCm) * 100}%` }}><i />{cm}</span>
            ))}
            <span className="ruler-window" style={{ left: `${panFrac * (1 - visibleFrac) * 100}%`, width: `${visibleFrac * 100}%` }} />
          </div>
        </div>
        <div className="wrap">
          <p className="pano-status" role="status">
            {scene.label} room · approx. {cmFrom}–{cmTo} cm of a {scene.sceneWidthCm} cm wall in view ·
            fit checked against your {roomWidth} cm wall. Room scenes are illustrative; dimensions come from the catalogue.
          </p>
          <ol className="piece-index" aria-label={`Pieces in the ${scene.label} room`}>
            {scene.hotspots.map((h, i) => {
              const p = bySlug.get(h.slug)!;
              return (
                <li key={h.slug}>
                  <button type="button" className={selected === h.slug ? "on" : ""} aria-pressed={selected === h.slug} onClick={() => setSelected(s => s === h.slug ? null : h.slug)}>
                    <b>{i + 1}</b> {p.name} · {dimsLabel(p)}
                  </button>
                  <Link href={`${b}/products/${p.slug}`}>View →</Link>
                </li>
              );
            })}
          </ol>
          {selectedProduct && (
            <FitCard key={selectedProduct.slug} store={store} product={selectedProduct}
              roomWidth={roomWidth} room={roomId} onClose={() => setSelected(null)} />
          )}
        </div>
      </section>

      <section className="section wrap" id="pieces" aria-label="All pieces">
        <div className="section-head">
          <h2 className="display">All ten pieces, measured.</h2>
          <Link className="link-arrow" href={`${b}/shop`}>Shop page →</Link>
        </div>
        <p className="section-sub">Width × depth × height on every card, seat height where you sit, lead time where you choose. Fit tags follow your {roomWidth} cm wall.</p>
        <ShopGrid store={store} products={store.products} roomWidth={roomWidth} />
      </section>

      <section className="materials" id="materials" aria-label="Materials and free swatches">
        <div className="wrap">
          <div className="section-head"><h2 className="display">Materials, before you commit.</h2></div>
          <p className="section-sub">Solid oak and walnut, oil not lacquer. Wool and linen covers that unzip. Swatches are free — live with them for a week, in your light, against your wall.</p>
          <div className="material-grid">
            {SWATCHES.map(s => (
              <figure key={s.id} className="material-card">
                <span className="material-img"><Image src={s.image} alt={`${s.label} material close-up`} fill sizes="(max-width:720px) 50vw, 25vw" /></span>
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
            <h2 className="display">Will it get in?</h2>
            <p className="section-sub">Room fit is only half the job. Check the route before delivery day:</p>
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
            <Image src="/img/nr-workshop.webp" alt="Oak chair frame joint on a workshop bench with hand tools" fill sizes="(max-width:900px) 92vw, 50vw" />
          </span>
          <div>
            <h2 className="display">Board by board, joint by joint.</h2>
            <p className="section-sub">Three family workshops in Denmark and Portugal. Mortise-and-tenon where a joint will do, hex key in every box, spare parts kept for ten years.</p>
            <div className="stats">
              {store.story.stats.map(s => <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}
            </div>
            <ul className="values-list">
              {store.values.map(v => <li key={v.title}><b>{v.title}.</b> {v.body}</li>)}
            </ul>
            <p><Link className="link-arrow" href={`${b}/about`}>About Norr →</Link></p>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-label="Journal" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2 className="display">Measuring guides &amp; notes.</h2>
          <Link className="link-arrow" href={`${b}/journal`}>All journal →</Link>
        </div>
        <div className="grid-3">
          {store.articles.map(a => (
            <article key={a.slug} className="article-card">
              <Link href={`${b}/journal/${a.slug}`}><div className="card-img">
                <Image src={a.image} alt={a.title} fill sizes="(max-width:720px) 92vw, 33vw" /></div></Link>
              <p className="meta">{a.date} · {a.readMins} min read</p>
              <h3><Link href={`${b}/journal/${a.slug}`}>{a.title}</Link></h3>
              <p>{a.excerpt}</p>
              <p><Link className="link-arrow" href={`${b}/journal/${a.slug}`}>Read →</Link></p>
            </article>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-label="Sample reviews" style={{ paddingTop: 0 }}>
        <div className="section-head"><h2 className="display">In their words — sample quotes.</h2></div>
        <p className="section-sub">Concept store: these quotes are illustrative, shown so the layout can be judged honestly.</p>
        <div className="grid-3">
          {store.testimonials.map(t => (
            <figure className="testi" key={t.name}>
              <p>“{t.quote}”</p>
              <figcaption className="who"><b>{t.name}</b> · {t.role}</figcaption>
            </figure>
          ))}
        </div>
        <div className="home-picks">
          <h3>Start with the room, or start here:</h3>
          <div className="grid-products">
            {["aava-armchair", "langbord-dining-table", "pall-stool", "lys-floor-lamp"].map(slug => (
              <ProductCard key={slug} store={store} product={bySlug.get(slug)!} roomWidth={roomWidth} />
            ))}
          </div>
        </div>
      </section>

      <Newsletter store={store} />
    </div>
  );
}
