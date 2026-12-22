"use client";
import { createContext, useContext, useEffect, useMemo, useState, ReactNode, useCallback } from "react";

export interface CartItem { key: string; slug: string; name: string; price: number; image: string; variant: string; qty: number; }
interface Ctx {
  items: CartItem[]; count: number; subtotal: number;
  add: (i: Omit<CartItem, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void;
  wishlist: string[]; toggleWish: (slug: string) => void; isWished: (slug: string) => boolean;
  drawerOpen: boolean; setDrawerOpen: (b: boolean) => void;
  toast: string; showToast: (m: string) => void;
  promo: string; setPromo: (c: string) => void;
}
const CartCtx = createContext<Ctx | null>(null);
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("cart"); return c; };

export function CartProvider({ storeSlug, children }: { storeSlug: string; children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState("");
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
  const showToast = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(""), 2600); }, []);
  const add = useCallback((i: Omit<CartItem, "key" | "qty">, qty = 1) => {
    const key = `${i.slug}|${i.variant}`;
    setItems((prev) => {
      const ex = prev.find((p) => p.key === key);
      if (ex) return prev.map((p) => p.key === key ? { ...p, qty: Math.min(99, p.qty + qty) } : p);
      return [...prev, { ...i, key, qty }];
    });
    setDrawerOpen(true);
  }, []);
  const setQty = useCallback((key: string, qty: number) =>
    setItems((prev) => qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => p.key === key ? { ...p, qty: Math.min(99, qty) } : p)), []);
  const remove = useCallback((key: string) => setItems((prev) => prev.filter((p) => p.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);
  const toggleWish = useCallback((slug: string) => setWishlist((w) => w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug]), []);
  const isWished = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const value = useMemo<Ctx>(() => ({
    items, count: items.reduce((a, i) => a + i.qty, 0), subtotal: items.reduce((a, i) => a + i.price * i.qty, 0),
    add, setQty, remove, clear, wishlist, toggleWish, isWished, drawerOpen, setDrawerOpen, toast, showToast, promo, setPromo,
  }), [items, add, setQty, remove, clear, wishlist, toggleWish, isWished, drawerOpen, toast, showToast, promo, setPromo]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
