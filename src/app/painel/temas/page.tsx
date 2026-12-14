import { getPanelStores } from "@/lib/panel-data";
import { ThemeShop } from "@/components/theme-shop/ThemeShop";

type Props = { searchParams: Promise<{ tema?: string; checkout?: string }> };

export default async function TemasPage({ searchParams }: Props) {
  const query = await searchParams;
  const stores = await getPanelStores().then((r) => r.stores ?? []).catch(() => []);
  return (
    <main className="panel-page">
      <ThemeShop stores={stores} initialTheme={query.tema} checkout={query.checkout} />
    </main>
  );
}
