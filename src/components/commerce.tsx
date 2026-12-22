"use client";
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { Product, Store } from "../lib/types";
import { useCart } from "../lib/cart";
import { money, stars } from "../lib/format";
import { ProductCard } from "./product";


// Variant price logic: quantity options (30ml/100ml, 250g/1kg) scale price; refills cost less.
export function variantPrice(base: number, variants: { name: string; options: string[] }[], sel: string[]): number {
  let price = base;
  variants.forEach((v, i) => {
    const qty = (o: string) => { const m = o.toLowerCase().match(/([0-9.]+)\s*(ml|g|kg|l)\b/); if (!m) return null;
      let n = parseFloat(m[1]); if (m[2] === "kg" || m[2] === "l") n *= 1000; return n; };
    const baseQty = qty(v.options[0]); const selQty = qty(sel[i] || "");
    if (baseQty && selQty && selQty !== baseQty) price = price * Math.pow(selQty / baseQty, 0.85);
    if (/refill/i.test(sel[i] || "")) price = price * 0.75;
  });
  return Math.round(price);
}

export function PdpBuy({ store, product }: { store: Store; product: Product }) {
  const { add, toggleWish, isWished, showToast } = useCart();
  const [img, setImg] = useState(0);
  const [qty, setQtyLocal] = useState(1);
  const [sel, setSel] = useState<string[]>(product.variants.map(v => v.options[0]));
  const wished = isWished(product.slug);
  const variantLabel = product.variants.map((v, i) => `${v.name}: ${sel[i]}`).join(" · ");
  const unitPrice = variantPrice(product.price, product.variants, sel);
  const comparePrice = product.compareAt ? variantPrice(product.compareAt, product.variants, sel) : undefined;
  return (
    <div className="pdp">
      <div>
        <div className="gallery-main">
          <Image key={img} src={product.images[img]} alt={`${product.name} — view ${img + 1}`} fill sizes="(max-width:900px) 92vw, 50vw" priority />
          {product.badge && <span className="badge" style={{ position: "absolute", top: "1rem", left: "1rem", background: "var(--accent)", color: "var(--accent-ink)", padding: ".4rem .8rem", borderRadius: "99px", fontSize: ".7rem", fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase" }}>{product.badge}</span>}
        </div>
        {product.images.length > 1 && (
          <div className="thumbs">{product.images.map((src, i) => (
            <button key={i} className={`thumb ${img === i ? "on" : ""}`} onClick={() => setImg(i)} aria-label={`View image ${i + 1} of ${product.name}`} aria-pressed={img === i}>
              <Image src={src} alt="" fill sizes="84px" /></button>
          ))}</div>
        )}
      </div>
      <div className="pdp-info">
        <p className="crumbs"><Link href={`/${store.slug}`}>Home</Link> / <Link href={`/${store.slug}/shop`}>Shop</Link> / {product.name}</p>
        <h1 className="display">{product.name}</h1>
        <p className="rating">{stars(product.rating)} <span>{product.rating} · {product.reviews} reviews</span></p>
        <p className="price" style={{ marginTop: ".8rem" }}>{comparePrice && <s>{money(comparePrice)}</s>}{money(unitPrice)}
          {comparePrice && <span style={{ color: "var(--accent)", fontSize: ".95rem", marginLeft: ".6rem" }}>Save {money(comparePrice - unitPrice)}</span>}</p>
        <p className="desc">{product.description}</p>
        {product.stock === "low" && <p className="stock-low">● Low stock — only a few left at this price</p>}
        {product.variants.map((v, vi) => (
          <fieldset className="variant-group" key={v.name} style={{ border: "none" }}>
            <span className="vlabel">{v.name}: <span>{sel[vi]}</span></span>
            <div className="opts">{v.options.map(o => (
              <button key={o} className={`opt ${sel[vi] === o ? "on" : ""}`} aria-pressed={sel[vi] === o}
                onClick={() => setSel(sel.map((s, i) => i === vi ? o : s))}>{o}</button>
            ))}</div>
          </fieldset>
        ))}
        <div className="qty-row">
          <div className="qty" aria-label="Quantity">
            <button aria-label="Decrease quantity" onClick={() => setQtyLocal(Math.max(1, qty - 1))}>−</button><span>{qty}</span>
            <button aria-label="Increase quantity" onClick={() => setQtyLocal(Math.min(99, qty + 1))}>+</button>
          </div>
          <button className="btn accent" onClick={() => add({ slug: product.slug, name: product.name, price: unitPrice, image: product.images[0], variant: variantLabel }, qty)}>
            Add to cart — {money(unitPrice * qty)}
          </button>
          <button className="btn ghost" aria-pressed={wished} onClick={() => { toggleWish(product.slug); showToast(wished ? "Removed from wishlist" : "Saved to wishlist ♡"); }}>
            {wished ? "♥ Saved" : "♡ Wishlist"}
          </button>
        </div>
        <div className="trust">
          <div><b>Free shipping</b>On orders over {money(store.freeShipOver)}</div>
          <div><b>Easy returns</b>See FAQ for the returns window</div>
          <div><b>Secure checkout</b>Demo checkout, no real charge</div>
        </div>
        <ul className="details-list">{product.details.map(d => <li key={d}>{d}</li>)}</ul>
      </div>
    </div>
  );
}

function useTotals(store: Store, promo: string) {
  const { subtotal } = useCart();
  const discount = promo.trim().toUpperCase() === store.promoCode ? subtotal * store.promoPct / 100 : 0;
  const shipping = subtotal === 0 ? 0 : (subtotal - discount >= store.freeShipOver ? 0 : store.shipFlat);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export function CartView({ store }: { store: Store }) {
  const { items, setQty, remove, promo: applied, setPromo: setApplied } = useCart();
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
                <button aria-label="Decrease quantity" onClick={() => setQty(i.key, i.qty - 1)}>−</button><span>{i.qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty(i.key, i.qty + 1)}>+</button>
              </div>
              <button className="muted" style={{ fontSize: ".86rem", marginTop: ".6rem", textDecoration: "underline" }} onClick={() => remove(i.key)}>Remove</button>
            </div>
            <b>{money(i.price * i.qty)}</b>
          </div>
        ))}
        <p style={{ marginTop: "1.6rem" }}><Link className="link-arrow" href={`${b}/shop`}>← Continue shopping</Link></p>
      </div>
      <aside className="summary">
        <h3>Order summary</h3>
        <p style={{ fontSize: ".92rem" }}>{t.subtotal - t.discount >= store.freeShipOver ? <b>You have free shipping 🎉</b> : <>Add <b>{money(store.freeShipOver - (t.subtotal - t.discount))}</b> more for free shipping</>}</p>
        <div className="progress"><i style={{ width: `${Math.min(100, (t.subtotal - t.discount) / store.freeShipOver * 100)}%` }} /></div>
        <div className="promo-row">
          <input className="input" placeholder={`Promo code (try ${store.promoCode})`} value={promo} onChange={e => setPromoInput(e.target.value)} aria-label="Promo code" />
          <button className="btn ghost" onClick={() => {
            if (promo.trim().toUpperCase() === store.promoCode) { setApplied(promo); setPromoMsg(`✓ ${store.promoPct}% discount applied`); }
            else { setApplied(""); setPromoMsg("That code is not valid."); }
          }}>Apply</button>
        </div>
        {promoMsg && <p role="status" style={{ fontSize: ".9rem", fontWeight: 600, color: applied ? "var(--accent)" : "#e5484d" }}>{promoMsg}</p>}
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
  const b = `/${store.slug}`;
  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  if (order) return (
    <div className="confirm">
      <div className="tick">✓</div>
      <p className="eyebrow">Order {order}</p>
      <h1 className="display">Thank you, {f.name.split(" ")[0]}.</h1>
      <p>Your {store.brand} order is confirmed (demo checkout — no payment was taken). A receipt would be sent to <b>{f.email}</b>, and delivery timing would follow the estimate in our FAQ.</p>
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
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiry)) er.expiry = "Use a valid MM/YY.";
    if (!/^\d{3,4}$/.test(f.cvc)) er.cvc = "3–4 digits.";
    setErrors(er);
    if (Object.keys(er).length === 0) { setOrder(`#${store.slug.slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`); clear(); setApplied(""); }
  };
  const field = (k: string, label: string, props: Record<string, string> = {}, full = false) => (
    <div className={`field ${full ? "full" : ""}`} key={k}>
      <label htmlFor={`co-${k}`}>{label} *</label>
      <input id={`co-${k}`} className="input" value={(f as Record<string, string>)[k]} onChange={e => set(k, e.target.value)} {...props} />
      {errors[k] && <span className="err">{errors[k]}</span>}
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
        {field("card", "Card number", { inputMode: "numeric", placeholder: "4242 4242 4242 4242" }, true)}
        {field("expiry", "Expiry MM/YY", { placeholder: "12/28" })}
        {field("cvc", "CVC", { inputMode: "numeric", placeholder: "123" })}
        <div className="field full"><button className="btn accent" type="submit" style={{ justifyContent: "center", padding: "1.15rem" }}>Pay {money(t.total)} (demo)</button></div>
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
        {promoErr && <p role="status" style={{ fontWeight: 600, color: "#e5484d", fontSize: ".9rem" }}>{promoErr}</p>}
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
    return store.products.filter(p => { const hay = [p.name, p.short, p.description, p.collection, ...p.tags].join(" ").toLowerCase(); return terms.every(t => hay.includes(t)); });
  }, [q, store]);
  const articles = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return [];
    return store.articles.filter(a => (a.title + a.excerpt).toLowerCase().includes(s));
  }, [q, store]);
  return (
    <div>
      <form className="search-big" onSubmit={e => e.preventDefault()} role="search">
        <label htmlFor="search-q" style={{ position: "absolute", left: "-9999px" }}>Search {store.brand}</label>
        <input id="search-q" className="input" placeholder={`Search ${store.brand}…`} value={q} onChange={e => setQ(e.target.value)} autoFocus />
        {q && <button type="button" className="btn ghost" onClick={() => setQ("")}>Clear</button>}
      </form>
      <div className="chips" style={{ margin: "1.4rem 0 2.4rem" }}>
        <span className="muted" style={{ alignSelf: "center", fontSize: ".9rem" }}>Popular:</span>
        {store.filters.slice(0, 5).map(f => <button key={f} className="chip" onClick={() => setQ(f)}>{f}</button>)}
      </div>
      <p className="muted" role="status" style={{ marginBottom: "1.6rem" }}>{q ? `${results.length} product${results.length === 1 ? "" : "s"} for “${q}”` : "Browse everything"}</p>
      {results.length === 0 ? (
        <div className="empty"><h3>No matches for “{q}”</h3><p>Check the spelling, or browse the full collection.</p>
          <p style={{ marginTop: "1.4rem" }}><Link className="btn" href={`/${store.slug}/shop`}>Shop all</Link></p></div>
      ) : <div className="grid-products">{results.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={(i % 4) * 70} />)}</div>}
      {articles.length > 0 && (
        <div style={{ marginTop: "3.5rem" }}><h3 className="display" style={{ fontSize: "1.8rem", marginBottom: "1.2rem" }}>From the journal</h3>
          {articles.map(a => <p key={a.slug} style={{ marginBottom: ".8rem" }}><Link className="link-arrow" href={`/${store.slug}/journal/${a.slug}`}>{a.title}</Link></p>)}
        </div>
      )}
    </div>
  );
}

export function WishlistView({ store }: { store: Store }) {
  const { wishlist } = useCart();
  const products = store.products.filter(p => wishlist.includes(p.slug));
  if (products.length === 0) return (
    <div className="empty"><h3>Your wishlist is empty</h3><p>Tap the ♡ on any product to save it here for later.</p>
      <p style={{ marginTop: "1.6rem" }}><Link className="btn" href={`/${store.slug}/shop`}>Discover products</Link></p></div>
  );
  return <div className="grid-products">{products.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={(i % 4) * 70} />)}</div>;
}
