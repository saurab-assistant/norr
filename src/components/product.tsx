"use client";
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { Product, Store } from "../lib/types";
import { useCart } from "../lib/cart";
import { money, stars } from "../lib/format";
import { Reveal } from "./ui";

export function ProductCard({ store, product, delay = 0 }: { store: Store; product: Product; delay?: number }) {
  const { add, toggleWish, isWished, showToast } = useCart();
  const wished = isWished(product.slug);
  const defaultVariant = product.variants.map(v => `${v.name}: ${v.options[0]}`).join(" · ");
  return (
    <Reveal delay={delay}>
      <article className={`card ${store.theme.card}`}>
        <div className="card-img">
          <Link href={`/${store.slug}/products/${product.slug}`} aria-label={product.name}>
            <Image src={product.images[0]} alt={product.name} fill sizes="(max-width:720px) 50vw, 25vw" />
          </Link>
          {product.badge && <span className="badge">{product.badge}</span>}
          <button className={`wish ${wished ? "on" : ""}`} aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={wished}
            onClick={() => { toggleWish(product.slug); showToast(wished ? "Removed from wishlist" : "Saved to wishlist ♡"); }}>{wished ? "♥" : "♡"}</button>
          <button className="quick" onClick={() => add({ slug: product.slug, name: product.name, price: product.price, image: product.images[0], variant: defaultVariant })}>
            Quick add — {money(product.price)}
          </button>
        </div>
        <div className="card-body">
          <div>
            <p className="cat">{store.collections.find(c => c.slug === product.collection)?.name || product.collection}</p>
            <h3><Link href={`/${store.slug}/products/${product.slug}`}>{product.name}</Link></h3>
            <p className="rating" aria-label={`Rated ${product.rating} of 5`}>{stars(product.rating)} <span>({product.reviews})</span></p>
          </div>
          <p className="price">{product.compareAt && <s>{money(product.compareAt)}</s>}{money(product.price)}</p>
        </div>
      </article>
    </Reveal>
  );
}

type Sort = "featured" | "price-asc" | "price-desc" | "rating" | "name";
export function ShopGrid({ store, products, showCollections = true }: { store: Store; products: Product[]; showCollections?: boolean }) {
  const [facet, setFacet] = useState<string>("All");
  const [collection, setCollection] = useState<string>("All");
  const [sort, setSort] = useState<Sort>("featured");
  const [maxPrice, setMaxPrice] = useState<number>(Math.max(...products.map(p => p.price)));
  const cap = Math.max(...products.map(p => p.price));

  const list = useMemo(() => {
    let l = products.filter(p =>
      (facet === "All" || p.tags.includes(facet)) &&
      (collection === "All" || p.collection === collection) &&
      p.price <= maxPrice);
    if (sort === "price-asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") l = [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "name") l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [products, facet, collection, sort, maxPrice]);

  const reset = () => { setFacet("All"); setCollection("All"); setSort("featured"); setMaxPrice(cap); };
  return (
    <div>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by type">
          {["All", ...store.filters.filter(f => products.some(p => p.tags.includes(f)))].map(f => (
            <button key={f} className={`chip ${facet === f ? "on" : ""}`} aria-pressed={facet === f} onClick={() => setFacet(f)}>{f}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: ".8rem", flexWrap: "wrap", alignItems: "center" }}>
          {showCollections && (
            <label className="muted" style={{ fontSize: ".88rem" }}>Collection{" "}
              <select className="select" value={collection} onChange={e => setCollection(e.target.value)} aria-label="Filter by collection">
                <option value="All">All collections</option>
                {store.collections.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select></label>
          )}
          <label className="muted" style={{ fontSize: ".88rem" }}>Sort{" "}
            <select className="select" value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label="Sort products">
              <option value="featured">Featured</option><option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option><option value="rating">Top rated</option><option value="name">Name A–Z</option>
            </select></label>
        </div>
      </div>
      <div style={{ display: "flex", gap: "1.2rem", alignItems: "center", flexWrap: "wrap", marginBottom: "2rem" }}>
        <label style={{ fontSize: ".9rem", fontWeight: 600 }}>Max price: {money(maxPrice)}{" "}
          <input type="range" min={Math.min(...products.map(p => p.price))} max={cap} step={1} value={maxPrice}
            onChange={e => setMaxPrice(Number(e.target.value))} aria-label="Maximum price" style={{ verticalAlign: "middle", accentColor: "var(--accent)" }} />
        </label>
        <span className="muted" role="status">{list.length} of {products.length} products</span>
        {(facet !== "All" || collection !== "All" || maxPrice < cap) && <button className="link-arrow" onClick={reset}>Clear filters</button>}
      </div>
      {list.length === 0 ? (
        <div className="empty"><h3>Nothing matches those filters</h3><p>Try widening the price or clearing a filter.</p>
          <p style={{ marginTop: "1.4rem" }}><button className="btn" onClick={reset}>Clear all filters</button></p></div>
      ) : (
        <div className="grid-products">{list.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={(i % 4) * 70} />)}</div>
      )}
    </div>
  );
}
