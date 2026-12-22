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
      <h1 className="display">All ten pieces, measured.</h1>
      <p>{store.tagline} Filter by room, material, max width or lead time. Free delivery over ${store.freeShipOver}.</p>
    </div>
    <div className="wrap" style={{ paddingBottom: "5rem" }}><ShopGrid store={store} products={store.products} /></div>
    <Newsletter store={store} />
  </>);
}
