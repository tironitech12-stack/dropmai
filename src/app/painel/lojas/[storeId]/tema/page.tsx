"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ThemeEditor } from "@/components/theme-editor/ThemeEditor";

/** ?testar=<tema> opens another theme on a draft, without changing the published store. */
function Editor() {
  const params = useParams<{ storeId: string }>();
  const tryTheme = useSearchParams().get("testar") ?? undefined;
  return <ThemeEditor key={tryTheme ?? "live"} storeId={params.storeId} tryTheme={tryTheme} />;
}

export default function ThemeEditorPage() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  );
}
