import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStore, stores } from "../../lib/stores";
import { CartProvider } from "../../lib/cart";
import { Header, Footer, CartDrawer, Toast } from "../../components/chrome";

export function generateStaticParams() { return stores.map(s => ({ store: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ store: string }> }): Promise<Metadata> {
  const { store: slug } = await params; const store = getStore(slug);
  if (!store) return {};
  return { title: `${store.brand} — ${store.industry}`, description: store.tagline };
}

export default async function StoreLayout({ children, params }: { children: React.ReactNode; params: Promise<{ store: string }> }) {
  const { store: slug } = await params;
  const store = getStore(slug);
  if (!store) notFound();
  const t = store.theme;
  const vars = {
    "--bg": t.bg, "--surface": t.surface, "--ink": t.ink, "--muted": t.muted,
    "--accent": t.accent, "--accent-ink": t.accentInk, "--line": t.line,
    "--dark": t.dark, "--dark-ink": t.darkInk, "--radius": t.radius,
    "--accent-on-dark": t.accentOnDark || t.accent,
    "--img-filter": t.imgFilter || "none",
    "--pill": parseInt(t.radius) === 0 ? "2px" : "99px",
    "--font-display": `var(--f-${t.fontDisplay})`, "--font-body": `var(--f-${t.fontBody})`,
  } as React.CSSProperties;
  return (
    <CartProvider storeSlug={store.slug}>
      <div className={`store ${t.uppercase ? "upper" : ""}`} data-motion={t.motion || "calm"} style={vars}>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header store={store} />
        <main id="main">{children}</main>
        <Footer store={store} />
        <CartDrawer store={store} />
        <Toast />
      </div>
    </CartProvider>
  );
}
