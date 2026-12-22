import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { CheckoutView } from "../../../components/commerce";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Checkout"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  return (
    <div className="wrap" style={{ paddingBottom: "5rem" }}>
      <div className="page-hero">
        <p className="crumbs"><Link href={`/${store.slug}`}>Home</Link> / <Link href={`/${store.slug}/cart`}>Cart</Link> / Checkout</p>
        <h1 className="display">Checkout</h1>
        <p>Demo checkout for this portfolio store — no real payment is taken.</p>
      </div>
      <CheckoutView store={store} />
    </div>
  );
}
