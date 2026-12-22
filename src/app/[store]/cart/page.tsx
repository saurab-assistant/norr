import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { CartView } from "../../../components/commerce";
import { ProductCard } from "../../../components/product";
import { SectionHead } from "../../../components/ui";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Cart"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  return (
    <div className="wrap">
      <div className="page-hero">
        <p className="crumbs"><Link href={`/${store.slug}`}>Home</Link> / Cart</p>
        <h1 className="display">Your cart</h1>
      </div>
      <CartView store={store} />
      <section className="section" style={{ paddingTop: "1rem" }}>
        <SectionHead eyebrow="Pairs well with" title="You may also like" href={`/${store.slug}/shop`} />
        <div className="grid-products">{store.products.slice(0, 4).map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={i * 70} />)}</div>
      </section>
    </div>
  );
}
