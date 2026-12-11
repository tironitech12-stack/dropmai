"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

export type StoreCustomer = { id: string; name: string; email: string; phone: string | null };
export type CustomerOrder = {
  id: string; status: string; placedAt: string; total: number;
  items: Array<{ title: string; quantity: number; unitPrice: number }>;
};

const key = (slug: string) => `dm-customer:${slug}`;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function apiBase() {
  return (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/$/, "");
}

export function getCustomerToken(slug: string): string | null {
  try { return window.localStorage.getItem(key(slug)); } catch { return null; }
}
function setCustomerToken(slug: string, token: string | null) {
  try {
    if (token) window.localStorage.setItem(key(slug), token); else window.localStorage.removeItem(key(slug));
  } catch { /* storage unavailable */ }
  emit();
}

async function call<T>(slug: string, path: string, init?: { method?: string; body?: unknown; token?: string | null }): Promise<T> {
  const response = await fetch(`${apiBase()}/api/v1/public/stores/${encodeURIComponent(slug)}/customer/${path}`, {
    method: init?.method ?? "GET",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(result.message) ? result.message.join("; ") : result.message;
    throw Object.assign(new Error(message || "Não foi possível concluir"), { status: response.status });
  }
  return result as T;
}

export async function customerAuth(slug: string, mode: "login" | "register", input: Record<string, string>) {
  const result = await call<{ token: string; customer: StoreCustomer }>(slug, mode, { method: "POST", body: input });
  setCustomerToken(slug, result.token);
  return result.customer;
}
export const customerLogout = (slug: string) => setCustomerToken(slug, null);
export const fetchCustomerOrders = (slug: string, token: string) =>
  call<{ orders: CustomerOrder[] }>(slug, "orders", { token }).then((r) => r.orders);

/** Current buyer of this store (null = logged out). `ready` is false until the browser storage was read. */
export function useStoreCustomer(slug: string) {
  const token = useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
    () => getCustomerToken(slug),
    () => null,
  );
  const [customer, setCustomer] = useState<StoreCustomer | null>(null);
  useEffect(() => {
    let alive = true;
    if (!token) { setCustomer(null); return; }
    call<{ customer: StoreCustomer }>(slug, "me", { token })
      .then((r) => { if (alive) setCustomer(r.customer); })
      .catch((error: { status?: number }) => {
        if (error?.status === 401) setCustomerToken(slug, null);
      });
    return () => { alive = false; };
  }, [slug, token]);
  return { token, customer };
}
