import { NextRequest, NextResponse } from "next/server";

const ORDER_ID = /^[a-z0-9]{20,40}$/;

export async function POST(request: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (!apiUrl) return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  if (!ORDER_ID.test(orderId)) return NextResponse.json({ message: "Pedido inválido" }, { status: 400 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Solicitação inválida" }, { status: 400 }); }
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/orders/${orderId}/pix`, {
      method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
      body: JSON.stringify({ customerEmail: body.customerEmail, customerDocument: body.customerDocument }),
      signal: AbortSignal.timeout(30_000),
    });
    const result = await response.json().catch(() => ({ message: "Erro ao gerar o Pix" }));
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ message: "API indisponível" }, { status: 503 });
  }
}
