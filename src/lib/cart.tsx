"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState, ReactNode, useCallback } from "react";

export interface CartItem { key: string; slug: string; name: string; price: number; image: string; variant: string; qty: number; }
interface Ctx {
  items: CartItem[]; count: number; subtotal: number;
  add: (i: Omit<CartItem, "key" | "qty">, qty?: number, openDrawer?: boolean) => void;
  setQty: (key: string, qty: number) => void; remove: (key: string) => CartItem | undefined;
  restore: (i: CartItem) => void; clear: () => void;
  wishlist: string[]; toggleWish: (slug: string) => void; isWished: (slug: string) => boolean;
  drawerOpen: boolean; setDrawerOpen: (b: boolean) => void;
  toast: { id: number; msg: string; actionLabel?: string; onAction?: () => void } | null;
  showToast: (m: string, actionLabel?: string, onAction?: () => void) => void; dismissToast: () => void;
  announce: string;
  promo: string; setPromo: (c: string) => void;
}
const CartCtx = createContext<Ctx | null>(null);
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("cart"); return c; };

export function CartProvider({ storeSlug, children }: { storeSlug: string; children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<Ctx["toast"]>(null);
  const [announce, setAnnounce] = useState("");
  const [promo, setPromoState] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(`cart-${storeSlug}`) || "[]"));
      setWishlist(JSON.parse(localStorage.getItem(`wish-${storeSlug}`) || "[]"));
      setPromoState(localStorage.getItem(`promo-${storeSlug}`) || "");
    } catch {}
    setLoaded(true);
  }, [storeSlug]);
  useEffect(() => { if (loaded) localStorage.setItem(`cart-${storeSlug}`, JSON.stringify(items)); }, [items, loaded, storeSlug]);
  useEffect(() => { if (loaded) localStorage.setItem(`wish-${storeSlug}`, JSON.stringify(wishlist)); }, [wishlist, loaded, storeSlug]);

  const setPromo = useCallback((c: string) => { setPromoState(c); try { localStorage.setItem(`promo-${storeSlug}`, c); } catch {} }, [storeSlug]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((m: string, actionLabel?: string, onAction?: () => void) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg: m, actionLabel, onAction });
    toastTimer.current = setTimeout(() => setToast(null), actionLabel ? 6000 : 2800);
  }, []);
  const add = useCallback((i: Omit<CartItem, "key" | "qty">, qty = 1, openDrawer = true) => {
    const key = `${i.slug}|${i.variant}`;
    setItems((prev) => {
      const ex = prev.find((p) => p.key === key);
      if (ex) return prev.map((p) => p.key === key ? { ...p, qty: Math.min(99, p.qty + qty) } : p);
      return [...prev, { ...i, key, qty }];
    });
    setAnnounce(`${i.name} added to cart`);
    if (openDrawer) {
      const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => setDrawerOpen(true), reduced ? 0 : 380);
    }
  }, []);
  const setQty = useCallback((key: string, qty: number) =>
    setItems((prev) => qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => p.key === key ? { ...p, qty: Math.min(99, qty) } : p)), []);
  const itemsRef = useRef<CartItem[]>([]);
  itemsRef.current = items;
  const remove = useCallback((key: string) => {
    const found = itemsRef.current.find((p) => p.key === key);
    setItems((prev) => prev.filter((p) => p.key !== key));
    if (found) setAnnounce(`${found.name} removed from cart`);
    return found;
  }, []);
  const restore = useCallback((i: CartItem) => setItems((prev) => prev.some((p) => p.key === i.key) ? prev : [...prev, i]), []);
  const clear = useCallback(() => setItems([]), []);
  const toggleWish = useCallback((slug: string) => setWishlist((w) => w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug]), []);
  const isWished = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const value = useMemo<Ctx>(() => ({
    items, count: items.reduce((a, i) => a + i.qty, 0), subtotal: items.reduce((a, i) => a + i.price * i.qty, 0),
    add, setQty, remove, restore, clear, wishlist, toggleWish, isWished, drawerOpen, setDrawerOpen, toast, showToast, dismissToast, announce, promo, setPromo,
  }), [items, add, setQty, remove, restore, clear, wishlist, toggleWish, isWished, drawerOpen, toast, showToast, dismissToast, announce, promo, setPromo]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
