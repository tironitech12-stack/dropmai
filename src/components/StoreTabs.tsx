"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function StoreTabs({ storeId }: { storeId: string }) {
  const pathname = usePathname();
  const base = `/painel/lojas/${storeId}`;
  const tabs = [
    { href: base, label: "Visão geral" },
    { href: `${base}/produtos`, label: "Produtos" },
    { href: `${base}/tema`, label: "Aparência" },
    { href: `${base}/dominio`, label: "Endereço" },
    { href: `${base}/publicacao`, label: "Publicação" },
  ];
  return <nav aria-label="Etapas da loja" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", margin: "1rem 0 1.5rem" }}>
    {tabs.map((tab) => <Link key={tab.href} href={tab.href}
      aria-current={pathname === tab.href ? "page" : undefined}
      className={`btn ${pathname === tab.href ? "btn-primary" : "btn-secondary"}`}>{tab.label}</Link>)}
  </nav>;
}
