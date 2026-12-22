"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Store } from "../lib/types";
import { useCart } from "../lib/cart";
import { money } from "../lib/format";

export function Header({ store }: { store: Store }) {
  const { count, setDrawerOpen, wishlist } = useCart();
  const [open, setOpen] = useState(false);
  const b = `/${store.slug}`;
  const links = [
    ["Shop", `${b}/shop`],
    ...store.collections.map(c => [c.name, `${b}/collections/${c.slug}`] as [string, string]),
    ["About", `${b}/about`], ["Journal", `${b}/journal`], ["Contact", `${b}/contact`],
  ] as [string, string][];
  return (
    <>
      <div className="announce">{store.announcement}</div>
      <header className={`header ${store.theme.header}`}>
        <div className="wrap header-in">
          <button className="icon-btn burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
          <nav className="nav" aria-label="Primary">
            {links.slice(0, 5).map(([t, h]) => <Link key={h} className="navlink" href={h}>{t}</Link>)}
          </nav>
          <Link className="logo" href={b}>{store.brand}</Link>
          <div className="header-icons">
            <nav className="nav" aria-label="Secondary">
              {links.slice(5).map(([t, h]) => <Link key={h} className="navlink" href={h}>{t}</Link>)}
            </nav>
            <Link className="icon-btn" href={`${b}/search`} aria-label="Search">⌕</Link>
            <Link className="icon-btn" href={`${b}/wishlist`} aria-label={`Wishlist, ${wishlist.length} items`}>♡{wishlist.length > 0 && <span className="cart-count">{wishlist.length}</span>}</Link>
            <button className="icon-btn" onClick={() => setDrawerOpen(true)} aria-label={`Open cart, ${count} items`}>👜{count > 0 && <span className="cart-count">{count}</span>}</button>
          </div>
        </div>
        <div className={`wrap mobile-nav ${open ? "open" : ""}`}>
          {links.map(([t, h]) => <Link key={h} className="navlink" href={h} onClick={() => setOpen(false)}>{t}</Link>)}
          <Link className="navlink" href={`${b}/faq`} onClick={() => setOpen(false)}>FAQ</Link>
          <Link className="navlink" href="/" onClick={() => setOpen(false)}>← All 10 stores</Link>
        </div>
      </header>
    </>
  );
}

export function CartDrawer({ store }: { store: Store }) {
  const { items, subtotal, drawerOpen, setDrawerOpen, setQty, remove, promo } = useCart();
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawerOpen(false); };
    if (drawerOpen) window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [drawerOpen, setDrawerOpen]);
  if (!drawerOpen) return null;
  const b = `/${store.slug}`;
  const discount = promo.trim().toUpperCase() === store.promoCode ? subtotal * store.promoPct / 100 : 0;
  const toFree = store.freeShipOver - (subtotal - discount);
  return (
    <>
      <div className="drawer-overlay" onClick={() => setDrawerOpen(false)} />
      <aside className="drawer" aria-label="Shopping cart">
        <div className="drawer-head"><h3>Your cart {items.length > 0 && `(${items.reduce((a, i) => a + i.qty, 0)})`}</h3>
          <button className="icon-btn" aria-label="Close cart" onClick={() => setDrawerOpen(false)}>✕</button></div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty"><h3>Your cart is empty</h3><p>Beautiful things are waiting.</p>
              <p style={{ marginTop: "1.4rem" }}><Link className="btn" href={`${b}/shop`} onClick={() => setDrawerOpen(false)}>Start shopping</Link></p></div>
          ) : (<>
            <p style={{ paddingTop: "1.2rem", fontSize: ".92rem" }}>{toFree > 0 ? <>Add <b>{money(toFree)}</b> more for free shipping</> : <b>You have free shipping 🎉</b>}</p>
            <div className="progress"><i style={{ width: `${Math.min(100, (subtotal - discount) / store.freeShipOver * 100)}%` }} /></div>
            {items.map(i => (
              <div className="cart-line" key={i.key}>
                <div className="img"><Image src={i.image} alt={i.name} fill sizes="96px" /></div>
                <div>
                  <Link href={`${b}/products/${i.slug}`} onClick={() => setDrawerOpen(false)}><b>{i.name}</b></Link>
                  <p className="muted" style={{ fontSize: ".86rem", margin: ".3rem 0 .7rem" }}>{i.variant}</p>
                  <div className="qty" style={{ width: "fit-content" }}>
                    <button aria-label="Decrease quantity" onClick={() => setQty(i.key, i.qty - 1)}>−</button><span>{i.qty}</span>
                    <button aria-label="Increase quantity" onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                  </div>
                  <button className="muted" style={{ fontSize: ".84rem", marginTop: ".6rem", textDecoration: "underline" }} onClick={() => remove(i.key)}>Remove</button>
                </div>
                <b>{money(i.price * i.qty)}</b>
              </div>
            ))}
          </>)}
        </div>
        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="sum-row total" style={{ border: "none", margin: 0, padding: 0 }}><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <p className="muted" style={{ fontSize: ".85rem", marginTop: ".4rem" }}>Shipping &amp; promo calculated at checkout. Try <b>{store.promoCode}</b>.</p>
            <Link className="btn accent" href={`${b}/checkout`} onClick={() => setDrawerOpen(false)}>Checkout</Link>
            <Link className="btn ghost" href={`${b}/cart`} onClick={() => setDrawerOpen(false)}>View full cart</Link>
          </div>
        )}
      </aside>
    </>
  );
}

export function Toast() { const { toast } = useCart(); return toast ? <div className="toast" role="status">{toast}</div> : null; }

export function Footer({ store }: { store: Store }) {
  const b = `/${store.slug}`;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link className="logo" href={b}>{store.brand}</Link>
            <p className="brand-blurb">{store.tagline}</p>
            <p className="brand-blurb">{store.contact.email}<br />{store.contact.phone}</p>
          </div>
          <div><h4>Shop</h4><ul>
            <li><Link href={`${b}/shop`}>All products</Link></li>
            {store.collections.map(c => <li key={c.slug}><Link href={`${b}/collections/${c.slug}`}>{c.name}</Link></li>)}
            <li><Link href={`${b}/search`}>Search</Link></li>
            <li><Link href={`${b}/wishlist`}>Wishlist</Link></li>
          </ul></div>
          <div><h4>Company</h4><ul>
            <li><Link href={`${b}/about`}>About us</Link></li>
            <li><Link href={`${b}/journal`}>Journal</Link></li>
            <li><Link href={`${b}/contact`}>Contact</Link></li>
            <li><Link href="/">← All 10 portfolio stores</Link></li>
          </ul></div>
          <div><h4>Help</h4><ul>
            <li><Link href={`${b}/faq`}>FAQ</Link></li>
            <li><Link href={`${b}/cart`}>Your cart</Link></li>
            <li><Link href={`${b}/checkout`}>Checkout</Link></li>
            {store.socials.map(s => <li key={s}><a href={`https://www.${s.toLowerCase()}.com/`} target="_blank" rel="noreferrer">{s} ↗</a></li>)}
          </ul></div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {store.brand}. Original concept store — portfolio demonstration.</span>
          <span>Free shipping over {money(store.freeShipOver)} · Code {store.promoCode} saves {store.promoPct}%</span>
        </div>
      </div>
    </footer>
  );
}
