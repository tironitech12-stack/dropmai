import { NextResponse } from "next/server";

/** Forward a public storefront call to the backend; only a validated slug is interpolated. */
export async function forwardPublic(
  slug: unknown,
  path: (slug: string) => string,
  body: Record<string, unknown>,
) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (!apiUrl) return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  if (typeof slug !== "string" || !/^[a-z0-9-]{2,80}$/.test(slug)) {
    return NextResponse.json({ message: "Loja inválida" }, { status: 400 });
  }
  try {
    const response = await fetch(`${apiUrl}${path(encodeURIComponent(slug))}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json().catch(() => ({ message: "Erro ao processar a solicitação" }));
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  }
}
