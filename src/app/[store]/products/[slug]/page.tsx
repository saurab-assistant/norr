import { notFound } from "next/navigation";
import { getStore, stores } from "../../../../lib/stores";
import { PdpBuy, ProductReviews } from "../../../../components/commerce";
import { ProductCard } from "../../../../components/product";
import { SectionHead } from "../../../../components/ui";
import { Newsletter } from "../../../../components/forms";
export function generateStaticParams() {
  return stores.flatMap(s => s.products.map(p => ({ store: s.slug, slug: p.slug })));
}
export default async function Page({ params }: { params: Promise<{ store: string; slug: string }> }) {
  const { store: slug, slug: pslug } = await params;
  const store = getStore(slug); if (!store) notFound();
  const product = store.products.find(p => p.slug === pslug); if (!product) notFound();
  const related = store.products.filter(p => p.slug !== pslug && p.collection === product.collection)
    .concat(store.products.filter(p => p.slug !== pslug && p.collection !== product.collection)).slice(0, 4);
  return (<>
    <div className="wrap"><PdpBuy store={store} product={product} /></div>
    <section className="section wrap" style={{ paddingTop: "1rem" }}>
      <SectionHead title="Same room, same tape measure." href={`/${store.slug}/shop`} linkText="All ten pieces" />
      <div className="grid-products">{related.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={i * 70} />)}</div>
    </section>
    <ProductReviews store={store} product={product} />
    <Newsletter store={store} />
  </>);
}
