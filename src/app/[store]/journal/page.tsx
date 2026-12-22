import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import Image from "next/image";
import { getStore } from "../../../lib/stores";
import { Reveal } from "../../../components/ui";
import { Newsletter } from "../../../components/forms";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Journal"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  const b = `/${store.slug}`;
  const [first, ...rest] = store.articles;
  return (<>
    <div className="wrap page-hero">
      <p className="crumbs"><Link href={b}>Rooms</Link> / Journal</p>
      <h1 className="display">Measuring guides &amp; workshop notes.</h1>
      <p>Wall widths, timber choices and light at 2700K — the numbers behind the catalogue.</p>
    </div>
    <div className="wrap" style={{ paddingBottom: "5rem" }}>
      <Reveal><article className="story" style={{ marginBottom: "4rem" }}>
        <Link href={`${b}/journal/${first.slug}`} className="img" style={{ display: "block" }}>
          <Image src={first.image} alt={first.title} fill sizes="(max-width:900px) 92vw, 45vw" priority /></Link>
        <div>
          <p className="meta">{first.date} · {first.readMins} min read</p>
          <h2 className="display">{first.title}</h2><p>{first.excerpt}</p>
          <p style={{ marginTop: "1.2rem" }}><Link className="btn" href={`${b}/journal/${first.slug}`}>Read the story</Link></p>
        </div>
      </article></Reveal>
      <div className="grid-3">
        {rest.map((a, i) => (
          <Reveal key={a.slug} delay={i * 80}><article className="article-card">
            <Link href={`${b}/journal/${a.slug}`}><div className="card-img">
              <Image src={a.image} alt={a.title} fill sizes="(max-width:720px) 92vw, 33vw" /></div></Link>
            <p className="meta" style={{ marginTop: "1.1rem" }}>{a.date} · {a.readMins} min read</p>
            <h3><Link href={`${b}/journal/${a.slug}`}>{a.title}</Link></h3><p>{a.excerpt}</p>
            <p style={{ marginTop: ".9rem" }}><Link className="link-arrow" href={`${b}/journal/${a.slug}`}>Read story →</Link></p>
          </article></Reveal>
        ))}
      </div>
    </div>
    <Newsletter store={store} />
  </>);
}
