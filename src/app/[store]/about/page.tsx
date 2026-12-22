import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import Image from "next/image";
import { getStore } from "../../../lib/stores";
import { Reveal, Marquee, SectionHead } from "../../../components/ui";
import { Newsletter } from "../../../components/forms";
import { stars } from "../../../lib/format";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "About"); }
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  const b = `/${store.slug}`;
  return (<>
    <div className="wrap page-hero">
      <p className="crumbs"><Link href={b}>Home</Link> / About</p>
      <p className="eyebrow" style={{ marginTop: "1rem" }}>{store.story.eyebrow}</p>
      <h1 className="display">{store.story.title}</h1>
      <p>{store.tagline}</p>
    </div>
    <div className="wrap"><div className="article-hero" style={{ marginTop: 0 }}>
      <Image src={store.story.image} alt={`Inside ${store.brand}`} fill sizes="92vw" priority /></div></div>
    <section className="section wrap" style={{ paddingTop: "2rem" }}>
      <div className="prose">{store.story.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div className="stats" style={{ maxWidth: "56rem", margin: "3rem auto 0" }}>
        {store.story.stats.map(s => <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}
      </div>
    </section>
    <Marquee items={store.theme.marquee} />
    <section className="section wrap">
      <SectionHead eyebrow="What we stand for" title="Our values" />
      <div className="grid-3">
        {store.values.map((v, i) => (
          <Reveal key={v.title} delay={i * 80}><div className="value" style={{ borderTopColor: "var(--accent)" }}>
            <p className="num">0{i + 1}</p><h3>{v.title}</h3><p className="muted">{v.body}</p>
          </div></Reveal>
        ))}
      </div>
    </section>
    <section className="section wrap" style={{ paddingTop: 0 }}>
      <SectionHead eyebrow="Customers" title="In their words" href={`${b}/shop`} linkText="Shop bestsellers" />
      <div className="grid-3">
        {store.testimonials.map((t, i) => (
          <Reveal key={t.name} delay={i * 80}><figure className="testi">
            <p className="rating">{stars(5)}</p><p>“{t.quote}”</p>
            <figcaption className="who"><b>{t.name}</b> · {t.role}</figcaption>
          </figure></Reveal>
        ))}
      </div>
      <div style={{ textAlign: "center", marginTop: "3.5rem" }}>
        <Link className="btn accent" href={`${b}/shop`}>Shop the collection →</Link>
      </div>
    </section>
    <Newsletter store={store} />
  </>);
}
