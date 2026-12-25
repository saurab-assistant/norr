"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Store } from "../lib/types";
import { useCart } from "../lib/cart";
import { money } from "../lib/format";
import { BackToTop } from "./ui";

const I = {
  search: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>,
  heart: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2.1.8-1.3 2.2-2.1 3.8-2.1 2.5 0 4.7 1.9 4.7 4.8 0 3.9-3.5 7.2-8.5 11.2Z" /></svg>,
  bag: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.6H8a1.8 1.8 0 0 1-1.8-1.6L5 8Z" /><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" /></svg>,
  menu: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  close: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>,
};

export function Header({ store }: { store: Store }) {
  const { count, setDrawerOpen, wishlist } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(was => was ? y > 6 : y > 24); // hysteresis: no flicker at the threshold
      headerRef.current?.style.setProperty("--scroll", max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : "0");
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [pathname]);
  const b = `/${store.slug}`;
  const links: [string, string][] = [
    ["Rooms", b],
    ["Pieces", `${b}/shop`],
    ["Materials", `${b}#materials`],
    ["Journal", `${b}/journal`],
    ["About", `${b}/about`],
  ];
  const isActive = (h: string) => h === b ? pathname === b : pathname === h;
  return (
    <>
      <div className="utility-bar">
        <div className="wrap utility-in">
          <Link href={`${b}#materials`}>Free swatches</Link>
          <span aria-hidden="true">·</span>
          <Link href={`${b}#delivery`}>60-day trial</Link>
          <span aria-hidden="true">·</span>
          <Link href={`${b}/faq`}>10-year frame warranty</Link>
        </div>
      </div>
      <header ref={headerRef} className={`header ${scrolled ? "scrolled" : ""}`}>
        <div className="wrap header-in">
          <button className="icon-btn burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? I.close : I.menu}</button>
          <Link className="logo" href={b} aria-label="NORR — home">NORR<span>Copenhagen</span></Link>
          <nav className="nav" aria-label="Primary">
            {links.map(([t, h]) => (
              <Link key={t} className={`navlink ${isActive(h) ? "active" : ""}`} aria-current={isActive(h) ? "page" : undefined} href={h}>{t}</Link>
            ))}
          </nav>
          <div className="header-icons">
            <Link className="icon-btn" href={`${b}/search`} aria-label="Search pieces">{I.search}</Link>
            <Link className="icon-btn" href={`${b}/wishlist`} aria-label={`Saved pieces, ${wishlist.length} items`}>{I.heart}{wishlist.length > 0 && <span className="cart-count">{wishlist.length}</span>}</Link>
            <button className="icon-btn" onClick={() => setDrawerOpen(true)} aria-label={`Open bag, ${count} items`}>{I.bag}{count > 0 && <span className="cart-count">{count}</span>}</button>
          </div>
        </div>
        <div className={`wrap mobile-nav ${open ? "open" : ""}`}>
          {links.map(([t, h]) => <Link key={t} className="navlink" href={h} onClick={() => setOpen(false)}>{t}</Link>)}
          {store.collections.map(c => <Link key={c.slug} className="navlink" href={`${b}/collections/${c.slug}`} onClick={() => setOpen(false)}>{c.name}</Link>)}
          <Link className="navlink" href={`${b}/faq`} onClick={() => setOpen(false)}>FAQ — delivery, doorway, returns</Link>
          <Link className="navlink" href={`${b}/contact`} onClick={() => setOpen(false)}>Contact</Link>
        </div>
        <span className="header-progress" aria-hidden="true" />
      </header>
    </>
  );
}

export function CartDrawer({ store }: { store: Store }) {
  const { items, subtotal, drawerOpen, setDrawerOpen, setQty, remove, restore, showToast, promo, setPromo } = useCart();
  const [closing, setClosing] = useState(false);
  const [promoInput, setPromoInput] = useState(promo);
  const [promoMsg, setPromoMsg] = useState("");
  const drawerRef = useRef<HTMLElement>(null);
  const invoker = useRef<Element | null>(null);

  const close = () => { setClosing(true); setTimeout(() => { setDrawerOpen(false); setClosing(false); }, 260); };

  useEffect(() => {
    if (!drawerOpen) return;
    invoker.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = drawerRef.current;
    el?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && el) {
        const f = [...el.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,[tabindex]:not([tabindex="-1"])'),
          ...document.querySelectorAll<HTMLElement>('.toast button')].filter(x => x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      (invoker.current as HTMLElement | null)?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);

  if (!drawerOpen) return null;
  const b = `/${store.slug}`;
  const discount = promo.trim().toUpperCase() === store.promoCode ? subtotal * store.promoPct / 100 : 0;
  const toFree = store.freeShipOver - (subtotal - discount);
  const doRemove = (key: string) => {
    const gone = remove(key);
    if (gone) showToast(`${gone.name} removed`, "Undo", () => restore(gone));
  };
  return (
    <>
      <div className={`drawer-overlay ${closing ? "out" : ""}`} onClick={close} />
      <aside ref={drawerRef} className={`drawer ${closing ? "out" : ""}`} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer-head"><h3 id="drawer-title">Your bag {items.length > 0 && `(${items.reduce((a, i) => a + i.qty, 0)})`}</h3>
          <button className="icon-btn" data-autofocus aria-label="Close cart" onClick={close}>{I.close}</button></div>
        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty"><h3>Your bag is empty</h3><p>Ten pieces, all measured. Start with the room.</p>
              <p style={{ marginTop: "1.4rem" }}><Link className="btn" href={`${b}/shop`} onClick={close}>Start shopping</Link></p></div>
          ) : (<>
            <p style={{ paddingTop: "1.2rem", fontSize: ".92rem" }} aria-live="polite">{toFree > 0 ? <>Add <b>{money(toFree)}</b> more for free shipping</> : <b>Free shipping unlocked ✓</b>}</p>
            <div className={`progress ${toFree <= 0 ? "done" : ""}`} role="progressbar" aria-label="Progress to free shipping" aria-valuemin={0} aria-valuemax={store.freeShipOver} aria-valuenow={Math.min(store.freeShipOver, Math.round(subtotal - discount))}><i style={{ width: `${Math.min(100, (subtotal - discount) / store.freeShipOver * 100)}%` }} /></div>
            {items.map(i => (
              <div className="cart-line" key={i.key}>
                <div className="img"><Image src={i.image} alt={i.name} fill sizes="96px" /></div>
                <div>
                  <Link href={`${b}/products/${i.slug}`} onClick={close}><b>{i.name}</b></Link>
                  <p className="muted" style={{ fontSize: ".86rem", margin: ".3rem 0 .7rem" }}>{i.variant}</p>
                  <div className="qty" style={{ width: "fit-content" }}>
                    <button aria-label={`Decrease quantity of ${i.name}`} onClick={() => i.qty <= 1 ? doRemove(i.key) : setQty(i.key, i.qty - 1)}>−</button>
                    <span key={i.qty} className="qty-num" aria-live="polite">{i.qty}</span>
                    <button aria-label={`Increase quantity of ${i.name}`} onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                  </div>
                  <button className="remove-btn" onClick={() => doRemove(i.key)}>Remove</button>
                </div>
                <b>{money(i.price * i.qty)}</b>
              </div>
            ))}
          </>)}
        </div>
        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="promo-row" style={{ marginTop: 0 }}>
              <input className="input" placeholder="Promo code" value={promoInput} onChange={e => setPromoInput(e.target.value)} aria-label="Promo code" />
              <button className="btn ghost" onClick={() => {
                if (promoInput.trim().toUpperCase() === store.promoCode) { setPromo(promoInput); setPromoMsg(`✓ ${store.promoPct}% discount applied`); }
                else { setPromo(""); setPromoMsg("That code is not valid."); }
              }}>Apply</button>
            </div>
            {promoMsg && <p role="status" className="promo-msg" style={{ color: discount ? "var(--accent)" : "var(--error)" }}>{promoMsg}</p>}
            <div className="sum-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="sum-row"><span>Discount ({store.promoCode})</span><span>−{money(discount)}</span></div>}
            <div className="sum-row total" style={{ border: "none", margin: 0, padding: ".4rem 0 0" }}><span>Total before shipping</span><span>{money(subtotal - discount)}</span></div>
            <p className="muted" style={{ fontSize: ".85rem", marginTop: ".4rem" }}>Shipping calculated at checkout.</p>
            <Link className="btn accent" href={`${b}/checkout`} onClick={close}>Checkout</Link>
            <Link className="btn ghost" href={`${b}/cart`} onClick={close}>View full cart</Link>
          </div>
        )}
      </aside>
    </>
  );
}

export function Toast() {
  const { toast, dismissToast, announce } = useCart();
  return (
    <>
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
      {toast && (
        <div className="toast" key={toast.id} role="status">
          <span>{toast.msg}</span>
          {toast.actionLabel && <button className="toast-action" onClick={() => { toast.onAction?.(); dismissToast(); }}>{toast.actionLabel}</button>}
          <button className="toast-x" aria-label="Dismiss notification" onClick={dismissToast}>✕</button>
        </div>
      )}
    </>
  );
}

export function Footer({ store }: { store: Store }) {
  const b = `/${store.slug}`;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-notice">
          <div className="notice-card">
            <b>Considered dimensions</b>
            <p>Wall run, doorway, stair turn, lift. Every piece lists its largest box — if the box fits, the piece fits.</p>
            <Link href={`${b}/faq`}>Doorway checklist →</Link>
          </div>
          <div className="notice-card">
            <b>Free swatches</b>
            <p>Oak, walnut, wool, linen. Live with them for a week before you choose a finish.</p>
            <Link href={`${b}#materials`}>Order swatches →</Link>
          </div>
          <div className="notice-card">
            <b>60 days at home</b>
            <p>Live with it for 60 days. Free collection and a full refund if it is not right.</p>
            <Link href={`${b}#delivery`}>Delivery &amp; trial →</Link>
          </div>
          <div className="notice-card">
            <b>10 years of spares</b>
            <p>Covers, inserts, legs and hardware kept for 10 years after a design retires.</p>
            <Link href={`${b}/about`}>How we make it →</Link>
          </div>
        </div>
        <div className="footer-grid">
          <div>
            <Link className="logo" href={b}>NORR<span>Copenhagen</span></Link>
            <p className="brand-blurb">{store.tagline}</p>
            <p className="brand-blurb">{store.contact.email}<br />{store.contact.phone}<br />{store.contact.address}</p>
          </div>
          <div><h4>Rooms</h4><ul>
            <li><Link href={`${b}#room-living`}>Living room</Link></li>
            <li><Link href={`${b}#room-dining`}>Dining room</Link></li>
            <li><Link href={`${b}#room-work`}>Work room</Link></li>
            <li><Link href={`${b}#materials`}>Materials &amp; swatches</Link></li>
          </ul></div>
          <div><h4>Pieces</h4><ul>
            <li><Link href={`${b}/shop`}>All ten pieces</Link></li>
            {store.collections.map(c => <li key={c.slug}><Link href={`${b}/collections/${c.slug}`}>{c.name}</Link></li>)}
            <li><Link href={`${b}/search`}>Search</Link></li>
            <li><Link href={`${b}/wishlist`}>Saved pieces</Link></li>
          </ul></div>
          <div><h4>Help</h4><ul>
            <li><Link href={`${b}/about`}>About</Link></li>
            <li><Link href={`${b}/journal`}>Journal</Link></li>
            <li><Link href={`${b}/faq`}>FAQ</Link></li>
            <li><Link href={`${b}/contact`}>Contact</Link></li>
            <li><Link href={`${b}/cart`}>Your bag</Link></li>
            <li><Link href={`${b}/checkout`}>Checkout</Link></li>
          </ul></div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {store.brand}. Original concept store — portfolio demonstration; no real orders are taken.</span>
          <span>Free delivery over {money(store.freeShipOver)} · 60-day trial · 10-year frame warranty</span>
        </div>
      </div>
      <BackToTop />
    </footer>
  );
}
