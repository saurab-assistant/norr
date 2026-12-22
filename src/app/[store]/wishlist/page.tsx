import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { WishlistView } from "../../../components/commerce";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Saved pieces"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  return (
    <div className="wrap" style={{ paddingBottom: "5rem" }}>
      <div className="page-hero">
        <p className="crumbs"><Link href={`/${store.slug}`}>Rooms</Link> / Saved pieces</p>
        <h1 className="display">Saved pieces</h1>
        <p>Saved on this device, with dimensions and fit tags. Add to bag when the tape measure says yes.</p>
      </div>
      <WishlistView store={store} />
    </div>
  );
}
