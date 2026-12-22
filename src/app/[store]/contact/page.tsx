import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { ContactForm, Newsletter } from "../../../components/forms";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Contact"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  const b = `/${store.slug}`;
  return (<>
    <div className="wrap page-hero">
      <p className="crumbs"><Link href={b}>Rooms</Link> / Contact</p>
      <h1 className="display">Ask us about a measurement.</h1>
      <p>Doorway too narrow, wall too short, finish undecided? We reply within one business day.</p>
    </div>
    <div className="wrap contact-grid">
      <div className="contact-info">
        <div><b>Email</b><p><a className="link-arrow" href={`mailto:${store.contact.email}`}>{store.contact.email}</a></p></div>
        <div><b>Phone</b><p>{store.contact.phone}</p></div>
        <div><b>Studio</b><p>{store.contact.address}</p></div>
        <div><b>Hours</b><p>{store.contact.hours}</p></div>
        <div><b>Quick answers</b><p>Shipping, returns and promo help live on our <Link className="link-arrow" href={`${b}/faq`}>FAQ page</Link>.</p></div>
      </div>
      <ContactForm store={store} />
    </div>
    <Newsletter store={store} />
  </>);
}
