import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { FaqList, Newsletter } from "../../../components/forms";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "FAQ"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  const b = `/${store.slug}`;
  return (<>
    <div className="wrap page-hero">
      <p className="crumbs"><Link href={b}>Rooms</Link> / FAQ</p>
      <h1 className="display">Delivery, doorway, returns.</h1>
      <p>Lead times, package sizes, the 60-day trial and care — answered. Still stuck? <Link className="link-arrow" href={`${b}/contact`}>Contact us</Link>.</p>
    </div>
    <div className="wrap" style={{ paddingBottom: "5rem" }}><FaqList store={store} /></div>
    <Newsletter store={store} />
  </>);
}
