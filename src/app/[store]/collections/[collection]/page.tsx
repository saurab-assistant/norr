import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getStore, stores } from "../../../../lib/stores";
import { ShopGrid } from "../../../../components/product";
import { Newsletter } from "../../../../components/forms";
export function generateStaticParams() {
  return stores.flatMap(s => s.collections.map(c => ({ store: s.slug, collection: c.slug })));
}
export default async function Page({ params }: { params: Promise<{ store: string; collection: string }> }) {
  const { store: slug, collection: cslug } = await params;
  const store = getStore(slug); if (!store) notFound();
  const col = store.collections.find(c => c.slug === cslug); if (!col) notFound();
  const products = store.products.filter(p => p.collection === cslug);
  const others = store.collections.filter(c => c.slug !== cslug);
  return (<>
    <div className="wrap page-hero">
      <p className="crumbs"><Link href={`/${store.slug}`}>Home</Link> / <Link href={`/${store.slug}/shop`}>Shop</Link> / {col.name}</p>
      <h1 className="display">{col.name}</h1>
      <p>{col.tagline} — {products.length} piece{products.length === 1 ? "" : "s"} in this collection.</p>
    </div>
    <div className="wrap" style={{ paddingBottom: "3rem" }}><ShopGrid store={store} products={products} showCollections={false} /></div>
    <section className="section wrap" style={{ paddingTop: "1rem" }}>
      <h2 className="display" style={{ fontSize: "2.2rem", marginBottom: "1.8rem" }}>Explore other collections</h2>
      <div className="grid-3">
        {others.map(c => (
          <Link key={c.slug} className="tile" href={`/${store.slug}/collections/${c.slug}`}>
            <Image src={c.image} alt={c.name} fill sizes="(max-width:720px) 92vw, 33vw" />
            <div className="tile-copy"><h3>{c.name}</h3><p>{c.tagline}</p></div>
          </Link>
        ))}
      </div>
    </section>
    <Newsletter store={store} />
  </>);
}
