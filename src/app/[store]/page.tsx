import { notFound } from "next/navigation";
import { getStore } from "../../lib/stores";
import { StoreHome } from "../../components/home";
export default async function Page({ params }: { params: Promise<{ store: string }> }) {
  const store = getStore((await params).store); if (!store) notFound();
  return <StoreHome store={store} />;
}
