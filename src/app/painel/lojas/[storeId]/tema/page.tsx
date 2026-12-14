"use client";

import { useParams } from "next/navigation";
import { ThemeEditor } from "@/components/theme-editor/ThemeEditor";

export default function ThemeEditorPage() {
  const params = useParams<{ storeId: string }>();
  return <ThemeEditor storeId={params.storeId} />;
}
