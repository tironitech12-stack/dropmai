import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { apiFetch } from "@/lib/api";
import { isPlatformHost } from "@/lib/subdomain";

type Props = {
  params: Promise<{ slug: string; pageSlug: string }>;
  searchParams: Promise<{ host?: string }>;
};

type PageData = { page: { slug: string; title: string; body: string } };

/** Resolves the store from a slug, or from the custom-domain host the middleware forwards. */
async function resolveSlug(slug: string, host?: string) {
  if (slug !== "_domain") return slug;
  try {
    const found = await apiFetch<{ store?: { slug?: string } | null }>(
      `/api/v1/public/domains/lookup?host=${encodeURIComponent(host ?? "")}`,
      { timeoutMs: 8000 },
    );
    return found.store?.slug ?? null;
  } catch {
    return null;
  }
}

export default async function StorePageView({ params, searchParams }: Props) {
  const { slug: rawSlug, pageSlug } = await params;
  const { host } = await searchParams;
  const slug = await resolveSlug(rawSlug, host);
  const SAFE = /^[a-z0-9-]{1,80}$/;
  // Both values end up in an API path: validate and encode, and never forward the visitor's session.
  if (!slug || !SAFE.test(slug) || !SAFE.test(pageSlug)) notFound();

  let data: PageData;
  let storeName = slug;
  try {
    data = await apiFetch<PageData>(`/api/v1/public/stores/${encodeURIComponent(slug)}/pages/${encodeURIComponent(pageSlug)}`, { timeoutMs: 10_000 });
    storeName = (await apiFetch<{ store: { name: string } }>(`/api/v1/public/stores/${encodeURIComponent(slug)}`, { timeoutMs: 10_000 })).store.name;
  } catch {
    notFound();
  }

  const home = isPlatformHost((await headers()).get("host")) ? `/loja/${slug}` : "/";
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "2.5rem 1.25rem", fontFamily: "system-ui, sans-serif" }}>
      <p><Link href={home}>← {storeName}</Link></p>
      <h1>{data.page.title}</h1>
      {/* Plain text only: no HTML from sellers is ever rendered. */}
      <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{data.page.body}</div>
    </main>
  );
}
