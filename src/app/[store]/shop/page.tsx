import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { ShopGrid } from "../../../components/product";
import { Newsletter } from "../../../components/forms";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Shop"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  return (<>
    <div className="wrap page-hero">
      <p className="crumbs"><Link href={`/${store.slug}`}>Rooms</Link> / Pieces</p>
      <h1 className="display">The collection</h1>
      <p>Ten pieces in solid oak, walnut and wool. Made to order, delivered free over ${store.freeShipOver}, and yours to live with for 60 days before you decide.</p>
    </div>
    <div className="wrap" style={{ paddingBottom: "5rem" }}><ShopGrid store={store} products={store.products} /></div>
    <Newsletter store={store} />
  </>);
}
