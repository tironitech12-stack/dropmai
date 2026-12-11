import { NextRequest, NextResponse } from "next/server";

const ACTIONS: Record<string, "GET" | "POST"> = { login: "POST", register: "POST", me: "GET", orders: "GET" };

/** Same-origin proxy so storefronts on their own (sub)domains can reach the buyer-account API without CORS. */
async function forward(request: NextRequest, { params }: { params: Promise<{ slug: string; action: string }> }) {
  const { slug, action } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (!apiUrl) return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  if (!/^[a-z0-9-]{2,80}$/.test(slug) || ACTIONS[action] !== request.method)
    return NextResponse.json({ message: "Requisição inválida" }, { status: 400 });

  let body: string | undefined;
  if (request.method === "POST") {
    try { body = JSON.stringify(await request.json()); } catch { return NextResponse.json({ message: "Dados inválidos" }, { status: 400 }); }
  }
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/stores/${slug}/customer/${action}`, {
      method: request.method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(request.headers.get("authorization") ? { Authorization: request.headers.get("authorization")! } : {}),
      },
      body,
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({ message: "Erro inesperado" }));
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  }
}

export { forward as GET, forward as POST };
