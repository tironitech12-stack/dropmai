import { StoreTabs } from "@/components/StoreTabs";

export default async function StoreLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return <><StoreTabs storeId={storeId} />{children}</>;
}
