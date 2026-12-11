import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (!apiUrl) return NextResponse.json({ message: "API indisponível" }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Pedido inválido" }, { status: 400 });
  }
  const slug = body.storeSlug;
  if (typeof slug !== "string" || !/^[a-z0-9-]{2,80}$/.test(slug)) {
    return NextResponse.json({ message: "Loja inválida" }, { status: 400 });
  }
  delete body.storeSlug;
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/stores/${encodeURIComponent(slug)}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(request.headers.get("authorization") ? { Authorization: request.headers.get("authorization")! } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({ message: "Erro ao enviar pedido" }));
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  }
}
