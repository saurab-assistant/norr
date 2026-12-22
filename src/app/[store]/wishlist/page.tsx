import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { WishlistView } from "../../../components/commerce";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Wishlist"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  return (
    <div className="wrap" style={{ paddingBottom: "5rem" }}>
      <div className="page-hero">
        <p className="crumbs"><Link href={`/${store.slug}`}>Home</Link> / Wishlist</p>
        <h1 className="display">Your wishlist</h1>
        <p>Saved pieces live here on this device. Add them to cart whenever you are ready.</p>
      </div>
      <WishlistView store={store} />
    </div>
  );
}
