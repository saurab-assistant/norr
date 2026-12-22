import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getStore, stores } from "../../../../lib/stores";
import { ProductCard } from "../../../../components/product";
import { SectionHead } from "../../../../components/ui";
import { Newsletter } from "../../../../components/forms";
export function generateStaticParams() {
  return stores.flatMap(s => s.articles.map(a => ({ store: s.slug, slug: a.slug })));
}
export default async function Page({ params }: { params: Promise<{ store: string; slug: string }> }) {
  const { store: slug, slug: aslug } = await params;
  const store = getStore(slug); if (!store) notFound();
  const article = store.articles.find(a => a.slug === aslug); if (!article) notFound();
  const others = store.articles.filter(a => a.slug !== aslug);
  const b = `/${store.slug}`;
  return (<>
    <div className="wrap page-hero" style={{ textAlign: "center" }}>
      <p className="crumbs"><Link href={b}>Home</Link> / <Link href={`${b}/journal`}>Journal</Link> / {article.title}</p>
      <p className="meta" style={{ marginTop: "1.4rem" }}>{article.date} · {article.readMins} min read · {store.brand}</p>
      <h1 className="display" style={{ maxWidth: "20ch", margin: "1rem auto" }}>{article.title}</h1>
      <p style={{ margin: "0 auto" }}>{article.excerpt}</p>
    </div>
    <div className="wrap"><div className="article-hero" style={{ marginTop: 0 }}>
      <Image src={article.image} alt={article.title} fill sizes="92vw" priority /></div></div>
    <section className="section wrap" style={{ paddingTop: "1.5rem" }}>
      <div className="prose">{article.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div style={{ textAlign: "center", marginTop: "3rem" }}>
        <Link className="btn accent" href={`${b}/shop`}>Shop {store.brand} →</Link>
      </div>
    </section>
    <section className="section wrap" style={{ paddingTop: 0 }}>
      <SectionHead eyebrow="Keep reading" title="More from the journal" href={`${b}/journal`} linkText="All stories" />
      <div className="grid-3">
        {others.map(a => (
          <article className="article-card" key={a.slug}>
            <Link href={`${b}/journal/${a.slug}`}><div className="card-img">
              <Image src={a.image} alt={a.title} fill sizes="(max-width:720px) 92vw, 33vw" /></div></Link>
            <p className="meta" style={{ marginTop: "1.1rem" }}>{a.date} · {a.readMins} min read</p>
            <h3><Link href={`${b}/journal/${a.slug}`}>{a.title}</Link></h3><p>{a.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
    <section className="section wrap" style={{ paddingTop: 0 }}>
      <SectionHead eyebrow="Shop the story" title="Bestsellers" href={`${b}/shop`} />
      <div className="grid-products">{store.products.slice(0, 4).map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={i * 70} />)}</div>
    </section>
    <Newsletter store={store} />
  </>);
}
