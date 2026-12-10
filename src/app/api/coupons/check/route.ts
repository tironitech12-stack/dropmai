import { NextRequest, NextResponse } from "next/server";
import { forwardPublic } from "../../_proxy";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Solicitação inválida" }, { status: 400 });
  }
  const { storeSlug, code, storeProductId, quantity } = body;
  return forwardPublic(storeSlug, (s) => `/api/v1/public/stores/${s}/coupons/check`, { code, storeProductId, quantity });
}
