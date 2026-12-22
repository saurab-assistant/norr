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
        <p className="crumbs"><Link href={`/${store.slug}`}>Rooms</Link> / Bag</p>
        <h1 className="display">Your bag</h1>
      </div>
      <CartView store={store} />
      <section className="section" style={{ paddingTop: "1rem" }}>
        <SectionHead title="Measured to go with it." href={`/${store.slug}/shop`} linkText="All ten pieces" />
        <div className="grid-products">{store.products.slice(0, 4).map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={i * 70} />)}</div>
      </section>
    </div>
  );
}
