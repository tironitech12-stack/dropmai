"use client";

import { useLinkStatus } from "next/link";

/** Spinner inside a <Link> while the next page is still loading. */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <i className="link-pending" role="status" aria-label="Carregando" /> : null;
}
