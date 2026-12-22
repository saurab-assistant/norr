import Image from "next/image";
import Link from "next/link";
import type { Store } from "../lib/types";
import { ProductCard } from "./product";
import { Reveal, Marquee, SectionHead } from "./ui";
import { Newsletter } from "./forms";
import { stars } from "../lib/format";

function Hero({ store }: { store: Store }) {
  const h = store.hero; const v = store.theme.hero;
  const ctas = (
    <div className="hero-ctas">
      <Link className="btn accent" href={h.ctaHref}>{h.cta} →</Link>
      <Link className="btn ghost" href={`/${store.slug}/about`}>Our story</Link>
    </div>
  );
  if (v === "split") return (
    <section className="hero hero-split">
      <div className="hero-copy">
        <p className="eyebrow">{h.eyebrow}</p><h1 className="display">{h.title}</h1><p>{h.sub}</p>{ctas}
      </div>
      <div className="hero-img"><Image src={h.image} alt={`${store.brand} — ${store.industry}`} fill sizes="50vw" priority /></div>
    </section>
  );
  if (v === "fullbleed") return (
    <section className="hero hero-full">
      <div className="bgimg"><Image src={h.image} alt={`${store.brand} — ${store.industry}`} fill sizes="100vw" priority /></div>
      <div className="wrap hero-copy" style={{ paddingLeft: 0 }}>
        <p className="eyebrow" style={{ color: "#fff" }}>{h.eyebrow}</p><h1 className="display">{h.title}</h1><p>{h.sub}</p>{ctas}
      </div>
    </section>
  );
  if (v === "centered") return (
    <section className="hero hero-centered wrap">
      <p className="eyebrow">{h.eyebrow}</p><h1 className="display">{h.title}</h1><p>{h.sub}</p>{ctas}
      <div className="hero-img"><Image src={h.image} alt={`${store.brand} — ${store.industry}`} fill sizes="90vw" priority /></div>
    </section>
  );
  if (v === "asymmetric") return (
    <section className="hero wrap"><div className="hero-asym">
      <div>
        <p className="eyebrow">{h.eyebrow}</p>
        <h1 className="display" style={{ margin: "1rem 0 1.3rem" }}>{h.title}</h1>
        <p className="muted" style={{ fontSize: "1.12rem", lineHeight: 1.7, maxWidth: "32rem", marginBottom: "2rem" }}>{h.sub}</p>{ctas}
      </div>
      <div className="imgs">
        <div className="a"><Image src={h.image} alt={`${store.brand} — ${store.industry}`} fill sizes="45vw" priority /></div>
        {h.image2 && <div className="b"><Image src={h.image2} alt={`${store.brand} detail`} fill sizes="25vw" /></div>}
      </div>
    </div></section>
  );
  if (v === "cinematic") return (
    <section className="hero hero-cine">
      <div className="bgimg"><Image src={h.image} alt="" fill sizes="100vw" priority /></div>
      <div className="inner wrap">
        <p className="eyebrow">{h.eyebrow}</p><h1 className="display">{h.title}</h1><p>{h.sub}</p>{ctas}
      </div>
    </section>
  );
  // poster
  const words = h.title.split(" ");
  return (
    <section className="hero hero-poster wrap">
      <p className="eyebrow">{h.eyebrow}</p>
      <h1 className="display">{words.slice(0, -1).join(" ")} <em>{words[words.length - 1]}</em></h1>
      <div className="row">
        <div><p className="muted" style={{ fontSize: "1.15rem", lineHeight: 1.7, marginBottom: "2rem" }}>{h.sub}</p>{ctas}</div>
        <div className="hero-img"><Image src={h.image} alt={`${store.brand} — ${store.industry}`} fill sizes="60vw" priority /></div>
      </div>
    </section>
  );
}

export function StoreHome({ store }: { store: Store }) {
  const b = `/${store.slug}`;
  const best = [...store.products].sort((a, c) => c.reviews - a.reviews).slice(0, 4);
  const featured = store.products.filter(p => !best.includes(p)).slice(0, 4);
  const sections: Record<string, React.ReactNode> = {};
  sections.collections = (

      <section className="section wrap">
        <SectionHead eyebrow="Collections" title="Shop by collection" href={`${b}/shop`} linkText="Shop all" />
        <div className="grid-3">
          {store.collections.map((c, i) => (
            <Reveal key={c.slug} delay={i * 90}>
              <Link className="tile" href={`${b}/collections/${c.slug}`}>
                <Image src={c.image} alt={c.name} fill sizes="(max-width:720px) 92vw, 33vw" />
                <div className="tile-copy"><h3>{c.name}</h3><p>{c.tagline}</p><p style={{ marginTop: ".7rem", fontWeight: 700 }}>Explore →</p></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
  );
  sections.bestsellers = (
      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead eyebrow="Bestsellers" title="Most loved right now" href={`${b}/shop`} />
        <div className="grid-products">{best.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={i * 70} />)}</div>
      </section>
  );
  sections.story = (
      <section className="section wrap" style={{ paddingTop: 0 }}>
        <div className="story">
          <Reveal><div className="img"><Image src={store.story.image} alt={`The ${store.brand} story`} fill sizes="(max-width:900px) 92vw, 45vw" /></div></Reveal>
          <Reveal delay={120}><div>
            <p className="eyebrow">{store.story.eyebrow}</p>
            <h2 className="display">{store.story.title}</h2>
            {store.story.body.slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
            <p style={{ marginTop: "1.4rem" }}><Link className="btn ghost" href={`${b}/about`}>Read our story</Link></p>
            <div className="stats">{store.story.stats.map(s => <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}</div>
          </div></Reveal>
        </div>
      </section>
  );
  sections.values = (
      <section className="section values"><div className="wrap">
        <SectionHead eyebrow="Why us" title={`The ${store.brand} difference`} />
        <div className="grid-3">
          {store.values.slice(0, 3).map((v, i) => (
            <Reveal key={v.title} delay={i * 90}><div className="value">
              <p className="num">0{i + 1}</p><h3>{v.title}</h3><p>{v.body}</p>
            </div></Reveal>
          ))}
        </div>
      </div></section>
  );
  sections.edit = (
      <section className="section wrap">
        <SectionHead eyebrow="The edit" title="New & noteworthy" href={`${b}/shop`} />
        <div className="grid-products">{featured.map((p, i) => <ProductCard key={p.slug} store={store} product={p} delay={i * 70} />)}</div>
      </section>
  );
  sections.reviews = (
      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead eyebrow="Reviews" title="Loved by customers" />
        <div className="grid-3">
          {store.testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 90}><figure className="testi">
              <p className="rating">{stars(5)}</p><p>“{t.quote}”</p>
              <figcaption className="who"><b>{t.name}</b> · {t.role}</figcaption>
            </figure></Reveal>
          ))}
        </div>
      </section>
  );
  sections.journal = (
      <section className="section wrap" style={{ paddingTop: 0 }}>
        <SectionHead eyebrow="Journal" title="Stories & guides" href={`${b}/journal`} linkText="All stories" />
        <div className="grid-3">
          {store.articles.map((a, i) => (
            <Reveal key={a.slug} delay={i * 90}><article className="article-card">
              <Link href={`${b}/journal/${a.slug}`}><div className="card-img">
                <Image src={a.image} alt={a.title} fill sizes="(max-width:720px) 92vw, 33vw" /></div></Link>
              <p className="meta" style={{ marginTop: "1.1rem" }}>{a.date} · {a.readMins} min read</p>
              <h3><Link href={`${b}/journal/${a.slug}`}>{a.title}</Link></h3>
              <p>{a.excerpt}</p>
              <p style={{ marginTop: ".9rem" }}><Link className="link-arrow" href={`${b}/journal/${a.slug}`}>Read story →</Link></p>
            </article></Reveal>
          ))}
        </div>
      </section>
  );
  const order: Record<string, string[]> = {
    quiet: ["collections", "story", "bestsellers", "values", "journal", "edit", "reviews"],
    calm: ["collections", "bestsellers", "story", "values", "edit", "reviews", "journal"],
    glam: ["bestsellers", "collections", "edit", "story", "reviews", "values", "journal"],
    bold: ["bestsellers", "values", "collections", "edit", "reviews", "story", "journal"],
    playful: ["bestsellers", "collections", "reviews", "story", "edit", "values", "journal"],
  };
  const seq = order[store.theme.motion || "calm"] || order.calm;
  return (
    <>
      <Hero store={store} />
      {store.theme.hero !== "cinematic" && <Marquee items={store.theme.marquee} />}
      {seq.map(k => <div key={k}>{sections[k]}</div>)}
      <Newsletter store={store} />
    </>
  );
}
