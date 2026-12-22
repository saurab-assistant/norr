"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Product, RoomId, Store } from "../lib/types";
import { useCart } from "../lib/cart";
import { money } from "../lib/format";
import { variantPrice } from "../lib/pricing";
import { dimsLabel, fitLabel, fitState, FIT_SHORT, leadFor, MATERIAL_DOT, ROOM_LABEL } from "../lib/furniture";

export const ROOM_WIDTH_PRESETS = [240, 300, 360, 420];

export function RoomWidthControl({ value, onChange, id = "room-width" }: { value: number; onChange: (n: number) => void; id?: string }) {
  return (
    <div className="room-width" role="group" aria-label="Your wall width">
      <span className="room-width-label" id={`${id}-label`}>Your wall</span>
      <div className="chips" role="group" aria-labelledby={`${id}-label`}>
        {ROOM_WIDTH_PRESETS.map(w => (
          <button key={w} type="button" className={`chip ${value === w ? "on" : ""}`} aria-pressed={value === w} onClick={() => onChange(w)}>{w} cm</button>
        ))}
      </div>
      <label className="room-width-slider">
        <span className="sr-only">Wall width in centimetres</span>
        <input type="range" min={180} max={480} step={10} value={value} onChange={e => onChange(Number(e.target.value))}
          aria-label="Wall width in centimetres" aria-valuetext={`${value} centimetres`} />
        <output aria-live="polite">{value} cm</output>
      </label>
    </div>
  );
}

export function WallAffordance({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="catalogue-width">
      <button type="button" className="wall-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        Your wall · <b>{value} cm</b> — {open ? "close" : "adjust"}
      </button>
      <span>Fit notes beneath each piece follow your wall.</span>
      {open && <RoomWidthControl value={value} onChange={onChange} id="shop-room-width" />}
    </div>
  );
}

export function DimensionLine({ product }: { product: Product }) {
  return (
    <p className="dim-line" aria-label={`Dimensions ${dimsLabel(product)}${product.seatH ? `, seat height ${product.seatH} centimetres` : ""}`}>
      <span className="dim-rule" aria-hidden="true"><i /><i /></span>
      <span>{dimsLabel(product)}{product.extendsTo ? ` → ${product.extendsTo}` : ""}{product.seatH ? ` · seat ${product.seatH}` : ""}</span>
    </p>
  );
}

export function ProductCard({ store, product, roomWidth = 300 }: { store: Store; product: Product; delay?: number; roomWidth?: number }) {
  const { add, toggleWish, isWished, showToast } = useCart();
  const wished = isWished(product.slug);
  const [added, setAdded] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [sel, setSel] = useState<string[]>(product.variants.map(v => v.options[0]));
  const cardRef = useRef<HTMLElement>(null);
  const quickBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeChoosing = () => { setChoosing(false); quickBtnRef.current?.focus(); };
  const fit = fitState(product, roomWidth);

  useEffect(() => {
    if (!choosing) return;
    sheetRef.current?.querySelector<HTMLElement>(".qc-opt.on, .qc-opt")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeChoosing(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choosing]);

  const chosenVariant = product.variants.map((v, i) => `${v.name}: ${sel[i]}`).join(" · ");
  const chosenPrice = variantPrice(product.price, product.variants, sel);
  const doAdd = () => {
    add({ slug: product.slug, name: product.name, price: chosenPrice, image: product.images[0], variant: chosenVariant });
    setAdded(true); setChoosing(false);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article ref={cardRef} className="card">
      <div className="card-img">
        <Link href={`/${store.slug}/products/${product.slug}`} aria-label={`${product.name}, ${dimsLabel(product)}`}>
          <Image src={product.images[0]} alt={product.name} fill sizes="(max-width:720px) 50vw, 25vw" />
        </Link>
        
        <button className={`wish ${wished ? "on" : ""}`} aria-label={wished ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`} aria-pressed={wished}
          onClick={() => { toggleWish(product.slug); showToast(wished ? "Removed from saved pieces" : "Saved — find it under the heart"); }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2.1.8-1.3 2.2-2.1 3.8-2.1 2.5 0 4.7 1.9 4.7 4.8 0 3.9-3.5 7.2-8.5 11.2Z" /></svg>
        </button>
        {choosing && createPortal(
          <>
            <div className="sheet-overlay" onClick={closeChoosing} />
            <div ref={sheetRef} className="quick-choose" role="dialog" aria-modal="true" aria-label={`Choose options for ${product.name}`}>
              <div className="qc-head"><b>{product.name}</b><button className="icon-btn" aria-label="Close options" onClick={closeChoosing}>✕</button></div>
              <p className="qc-dims">{dimsLabel(product)}{product.seatH ? ` · seat ${product.seatH} cm` : ""} · {fitLabel(product, roomWidth)}</p>
              {product.variants.map((v, vi) => (
                <div key={v.name} className="qc-group">
                  <span className="qc-label">{v.name}</span>
                  <div className="qc-opts">{v.options.map(o => (
                    <button key={o} className={`qc-opt ${sel[vi] === o ? "on" : ""}`} aria-pressed={sel[vi] === o}
                      onClick={() => setSel(sel.map((s, i) => i === vi ? o : s))}>{o}</button>
                  ))}</div>
                </div>
              ))}
              <p className="qc-lead" aria-live="polite">{leadFor(product, sel)} · {product.package.boxes === 1 ? "1 box" : `${product.package.boxes} boxes`}, largest {product.package.dims}</p>
              <button className="qc-add" onClick={doAdd}>Add to bag — {money(chosenPrice)}</button>
            </div>
          </>,
          cardRef.current?.closest(".store") || document.body
        )}
      </div>
      <div className="card-body">
        <p className="cat">{product.rooms.map(r => ROOM_LABEL[r]).join(" · ")}</p>
        <h3><Link href={`/${store.slug}/products/${product.slug}`}>{product.name}</Link></h3>
        <div className="card-foot">
          <p className="price">from {money(product.price)}</p>
          <button ref={quickBtnRef} className="add-link" aria-live="polite" aria-haspopup="dialog"
            aria-label={`Choose options for ${product.name} and add to bag`} onClick={() => setChoosing(true)}>
            {added ? "Added ✓" : "Add +"}
          </button>
        </div>
        <DimensionLine product={product} />
        <p className="card-meta">
          <span className="mat-dots" aria-label={`Materials: ${product.materials.join(", ")}`}>
            {product.materials.map(m => <i key={m} style={{ background: MATERIAL_DOT[m] || "#C9D8DE" }} title={m} />)}
          </span>
          <span>{product.materials.join(" · ")} · {product.leadTime.label.toLowerCase()}</span>
        </p>
        <p className={`fit-tag fit-${fit}`}>{fitLabel(product, roomWidth)}</p>
      </div>
    </article>
  );
}

type Sort = "featured" | "price-asc" | "price-desc" | "width-asc" | "name";
export function ShopGrid({ store, products, roomWidth: controlledWidth, onRoomWidth }: {
  store: Store; products: Product[]; showCollections?: boolean;
  roomWidth?: number; onRoomWidth?: (n: number) => void;
}) {
  const [room, setRoom] = useState<RoomId | "all">("all");
  const [material, setMaterial] = useState<string>("All");
  const [sort, setSort] = useState<Sort>("featured");
  const cap = Math.max(...products.map(p => p.dims.w));
  const minW = Math.min(...products.map(p => p.dims.w));
  const [maxWidth, setMaxWidth] = useState<number>(cap);
  const [shipsIn, setShipsIn] = useState<number>(0); // 0 = any
  const [ownWidth, setOwnWidth] = useState(300);
  const [refineOpen, setRefineOpen] = useState(false);
  const roomWidth = controlledWidth ?? ownWidth;
  const setRoomWidth = onRoomWidth ?? setOwnWidth;
  const materials = useMemo(() => [...new Set(products.flatMap(p => p.materials))], [products]);

  const list = useMemo(() => {
    let l = products.filter(p =>
      (room === "all" || p.rooms.includes(room)) &&
      (material === "All" || p.materials.includes(material)) &&
      p.dims.w <= maxWidth &&
      (shipsIn === 0 || p.leadTime.weeksMax <= shipsIn));
    if (sort === "price-asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "width-asc") l = [...l].sort((a, b) => a.dims.w - b.dims.w);
    if (sort === "name") l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [products, room, material, sort, maxWidth, shipsIn]);

  const reset = () => { setRoom("all"); setMaterial("All"); setSort("featured"); setMaxWidth(cap); setShipsIn(0); };
  const filtered = room !== "all" || material !== "All" || maxWidth < cap || shipsIn !== 0;

  if (controlledWidth !== undefined) {
    return (
      <div className="grid-products">{list.map(p => <ProductCard key={p.slug} store={store} product={p} roomWidth={roomWidth} />)}</div>
    );
  }
  return (
    <div>
      <div className="toolbar" aria-label="Filter pieces">
        <div className="chips" role="group" aria-label="Filter by room">
          {(["all", "living", "dining", "work"] as const).map(r => (
            <button key={r} className={`chip ${room === r ? "on" : ""}`} aria-pressed={room === r} onClick={() => setRoom(r)}>
              {r === "all" ? "All rooms" : ROOM_LABEL[r]}
            </button>
          ))}
        </div>
        <div className="chips chips-material" role="group" aria-label="Filter by material">
          {materials.map(m => (
            <button key={m} className={`chip ${material === m ? "on" : ""}`} aria-pressed={material === m}
              aria-label={material === m ? `${m} (selected — tap to show all materials)` : `Filter by ${m}`}
              onClick={() => setMaterial(material === m ? "All" : m)}>{m}</button>
          ))}
        </div>
        <div className="toolbar-end">
          <label className="filter-field">Sort
            <select className="select" value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label="Sort pieces">
              <option value="featured">Featured</option>
              <option value="width-asc">Narrowest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
          <button type="button" className="refine-toggle" aria-expanded={refineOpen} onClick={() => setRefineOpen(o => !o)}>
            Refine · wall <b>{roomWidth} cm</b> {refineOpen ? "— close" : "— adjust"}
          </button>
          <span className="muted toolbar-count" role="status">{list.length} of {products.length} pieces</span>
          {filtered && <button className="link-arrow" onClick={reset}>Clear filters</button>}
        </div>
      </div>
      {refineOpen && (
        <div className="refine-panel">
          <label className="filter-field">Max width: <output>{maxWidth} cm</output>
            <input type="range" min={minW} max={cap} step={2} value={maxWidth} onChange={e => setMaxWidth(Number(e.target.value))} aria-label="Maximum width in centimetres" />
          </label>
          <label className="filter-field">Ships in
            <select className="select" value={shipsIn} onChange={e => setShipsIn(Number(e.target.value))} aria-label="Ships within">
              <option value={0}>Any lead time</option>
              <option value={1}>1 week</option>
              <option value={2}>2 weeks</option>
              <option value={4}>4 weeks</option>
            </select>
          </label>
          <div className="refine-wall">
            <RoomWidthControl value={roomWidth} onChange={setRoomWidth} id="shop-room-width" />
            <span>Fit notes beneath each piece follow your wall.</span>
          </div>
        </div>
      )}
      {list.length === 0 ? (
        <div className="empty"><h3>Nothing matches those filters</h3><p>Try a wider max width or a longer lead time.</p>
          <p style={{ marginTop: "1.4rem" }}><button className="btn" onClick={reset}>Clear all filters</button></p></div>
      ) : (
        <div className="grid-products">{list.map(p => <ProductCard key={p.slug} store={store} product={p} roomWidth={roomWidth} />)}</div>
      )}
    </div>
  );
}
