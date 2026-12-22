import { notFound } from "next/navigation";
import { storeMeta } from "../../../lib/meta";
import Link from "next/link";
import { getStore } from "../../../lib/stores";
import { SearchView } from "../../../components/commerce";
export async function generateMetadata({ params }: { params: Promise<{ store: string }> }) { return storeMeta((await params).store, "Search"); }
export default async function Page({ params, searchParams }: { params: Promise<{ store: string }>; searchParams: Promise<{ q?: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  const { q } = await searchParams;
  return (
    <div className="wrap" style={{ paddingBottom: "5rem" }}>
      <div className="page-hero">
        <p className="crumbs"><Link href={`/${store.slug}`}>Home</Link> / Search</p>
        <h1 className="display">Search {store.brand}</h1>
      </div>
      <SearchView store={store} initial={q || ""} />
    </div>
  );
}
